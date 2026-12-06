import { XMLParser } from 'fast-xml-parser';

// Cliente del Flex Web Service de Interactive Brokers (solo lectura).
// Docs: https://www.interactivebrokers.com/docs/web-api/flex-web-service/
export const FLEX_BASE = 'https://ndcdyn.interactivebrokers.com/AccountManagement/FlexWebService';
const USER_AGENT = 'MindwayCapital/1.0';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseAttributeValue: false,
  parseTagValue: false,
  isArray: (name) =>
    ['FlexStatement', 'OpenPosition', 'Trade', 'CashReportCurrency', 'EquitySummaryByReportDateInBase'].includes(name),
});

export class FlexError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

const num = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};

// IBKR usa "20240115;093000", "20240115", "2024-01-15, 09:30:00" o "2024-01-15;09:30:00"
export const parseIbDate = (v) => {
  if (!v) return null;
  const m = String(v).match(/^(\d{4})-?(\d{2})-?(\d{2})(?:[;,\s]+(\d{2}):?(\d{2}):?(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h = '00', mi = '00', s = '00'] = m;
  const date = new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
};

const ymd = (v) => {
  const d = parseIbDate(v);
  return d ? d.toISOString().slice(0, 10) : null;
};

// Respuesta de SendRequest / GetStatement con error: <FlexStatementResponse><Status>Fail</Status><ErrorCode>…
export const parseFlexStatus = (xml) => {
  const doc = parser.parse(xml);
  const r = doc.FlexStatementResponse;
  if (!r) return null;
  return {
    status: r.Status,
    referenceCode: r.ReferenceCode,
    url: r.Url,
    errorCode: r.ErrorCode ? String(r.ErrorCode) : undefined,
    errorMessage: r.ErrorMessage,
  };
};

// Convierte el XML del reporte (FlexQueryResponse) en posiciones, operaciones y resumen de cuenta.
export const parseFlexStatement = (xml) => {
  const doc = parser.parse(xml);
  const statements = doc?.FlexQueryResponse?.FlexStatements?.FlexStatement;
  if (!statements) throw new FlexError('El reporte de IBKR no tiene el formato esperado (FlexQueryResponse).', 'FORMAT');

  const positions = [];
  const trades = [];
  const accounts = [];

  for (const st of statements) {
    const accountId = st.accountId || '';

    for (const p of st.OpenPositions?.OpenPosition || []) {
      // Ignora filas de detalle por lote; usa el resumen por símbolo
      if (p.levelOfDetail && p.levelOfDetail !== 'SUMMARY') continue;
      positions.push({
        accountId: p.accountId || accountId,
        symbol: p.symbol,
        description: p.description || null,
        assetCategory: p.assetCategory || null,
        currency: p.currency || null,
        quantity: num(p.position),
        markPrice: num(p.markPrice),
        positionValue: num(p.positionValue),
        costBasisPrice: num(p.costBasisPrice),
        costBasisMoney: num(p.costBasisMoney),
        unrealizedPnl: num(p.fifoPnlUnrealized),
        reportDate: ymd(p.reportDate),
      });
    }

    for (const t of st.Trades?.Trade || []) {
      if (t.levelOfDetail && t.levelOfDetail !== 'EXECUTION') continue;
      const tradeId = t.tradeID || t.transactionID || t.ibExecID;
      if (!tradeId) continue;
      trades.push({
        accountId: t.accountId || accountId,
        tradeId: String(tradeId),
        dateTime: parseIbDate(t.dateTime || t.tradeDate),
        symbol: t.symbol,
        description: t.description || null,
        assetCategory: t.assetCategory || null,
        currency: t.currency || null,
        buySell: t.buySell || null,
        quantity: num(t.quantity),
        price: num(t.tradePrice),
        proceeds: num(t.proceeds),
        commission: num(t.ibCommission),
        realizedPnl: num(t.fifoPnlRealized),
      });
    }

    // Efectivo: fila resumen en moneda base
    const cashRows = st.CashReport?.CashReportCurrency || [];
    const cashBase = cashRows.find((c) => c.currency === 'BASE_SUMMARY') || cashRows[0];
    // Patrimonio: último día del resumen
    const equityRows = st.EquitySummaryInBase?.EquitySummaryByReportDateInBase || [];
    const lastEquity = equityRows[equityRows.length - 1];

    accounts.push({
      accountId,
      fromDate: ymd(st.fromDate),
      toDate: ymd(st.toDate),
      currency: lastEquity?.currency || (cashBase?.currency !== 'BASE_SUMMARY' ? cashBase?.currency : null) || null,
      cash: num(cashBase?.endingCash) ?? num(lastEquity?.cash),
      totalEquity: num(lastEquity?.total),
      reportDate: ymd(lastEquity?.reportDate) || ymd(st.toDate),
    });
  }

  return { positions, trades, accounts };
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FLEX_MESSAGES = {
  1012: 'El token de IBKR expiró. Genera uno nuevo en Configuración → Flex Web Service.',
  1015: 'El token de IBKR no es válido.',
  1014: 'El ID de la consulta (Query ID) no es válido.',
  1018: 'IBKR recibió demasiadas solicitudes. Espera un minuto e intenta de nuevo.',
  1020: 'Token o Query ID inválidos.',
};

const toFlexError = (s) =>
  new FlexError(FLEX_MESSAGES[s.errorCode] || `IBKR respondió con error ${s.errorCode}: ${s.errorMessage || 'desconocido'}`, s.errorCode);

// Pide el reporte a IBKR y espera hasta que esté listo. fetchImpl y wait se pueden inyectar en pruebas.
export const fetchFlexStatement = async (
  { token, queryId },
  { fetchImpl = fetch, wait = sleep, attempts = 8 } = {}
) => {
  const get = async (url) => {
    let res;
    try {
      res = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30000) });
    } catch {
      throw new FlexError('No se pudo conectar con Interactive Brokers. Revisa tu internet e intenta de nuevo.', 'NETWORK');
    }
    if (!res.ok) throw new FlexError(`IBKR respondió HTTP ${res.status}`, `HTTP_${res.status}`);
    return res.text();
  };

  const sendXml = await get(`${FLEX_BASE}/SendRequest?t=${encodeURIComponent(token)}&q=${encodeURIComponent(queryId)}&v=3`);
  const sent = parseFlexStatus(sendXml);
  if (!sent) throw new FlexError('Respuesta inesperada de IBKR al solicitar el reporte.', 'FORMAT');
  if (sent.status !== 'Success') throw toFlexError(sent);

  // Solo seguimos la URL si es de IBKR (el token viaja en ella)
  const base = /^https:\/\/[a-z0-9.-]+\.interactivebrokers\.com\//i.test(sent.url || '') ? sent.url : `${FLEX_BASE}/GetStatement`;
  for (let i = 0; i < attempts; i += 1) {
    await wait(i === 0 ? 2000 : 5000); // IBKR: máx. 1 solicitud/seg y 10/min
    const xml = await get(`${base}?t=${encodeURIComponent(token)}&q=${encodeURIComponent(sent.referenceCode)}&v=3`);
    const status = parseFlexStatus(xml);
    if (!status) return xml; // es el reporte
    if (status.errorCode === '1019') continue; // aún generándose
    throw toFlexError(status);
  }
  throw new FlexError('IBKR tardó demasiado en generar el reporte. Intenta de nuevo en unos minutos.', 'TIMEOUT');
};
