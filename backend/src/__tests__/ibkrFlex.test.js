import fs from 'fs';
import path from 'path';
import { parseFlexStatement, parseFlexStatus, parseIbDate, fetchFlexStatement, FlexError } from '../../services/ibkrFlex.js';
import { encrypt, decrypt } from '../../utils/secretBox.js';

const xml = fs.readFileSync(path.join(__dirname, 'fixtures', 'flex-statement.xml'), 'utf8');

const ok = (body) => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(body) });
const sendOk = `<FlexStatementResponse timestamp="x"><Status>Success</Status><ReferenceCode>REF1</ReferenceCode><Url>https://ndcdyn.interactivebrokers.com/AccountManagement/FlexWebService/GetStatement</Url></FlexStatementResponse>`;
const inProgress = `<FlexStatementResponse><Status>Warn</Status><ErrorCode>1019</ErrorCode><ErrorMessage>Statement generation in progress.</ErrorMessage></FlexStatementResponse>`;

describe('parseFlexStatement', () => {
  const parsed = parseFlexStatement(xml);

  test('posiciones: solo filas resumen, con números', () => {
    expect(parsed.positions.map((p) => p.symbol)).toEqual(['AAPL', 'VOO']);
    expect(parsed.positions[0]).toMatchObject({ quantity: 10, markPrice: 230.5, unrealizedPnl: 505, reportDate: '2026-12-04', accountId: 'U1234567' });
  });

  test('operaciones: solo ejecuciones, con fecha y P&L', () => {
    expect(parsed.trades.map((t) => t.tradeId)).toEqual(['111', '112']);
    expect(parsed.trades[1]).toMatchObject({ buySell: 'SELL', quantity: -2, commission: -1.5, realizedPnl: 120.4 });
    expect(parsed.trades[0].dateTime.toISOString()).toBe('2026-03-15T14:30:00.000Z');
    expect(parsed.trades[1].dateTime.toISOString()).toBe('2026-06-01T10:05:00.000Z');
  });

  test('resumen de cuenta: último patrimonio y efectivo', () => {
    expect(parsed.accounts).toEqual([
      { accountId: 'U1234567', fromDate: '2026-01-01', toDate: '2026-12-04', currency: 'USD', cash: 1200.25, totalEquity: 26100.75, reportDate: '2026-12-04' },
    ]);
  });

  test('XML que no es un reporte lanza FlexError', () => {
    expect(() => parseFlexStatement('<Otro/>')).toThrow(FlexError);
  });
});

describe('utilidades', () => {
  test('parseIbDate acepta formatos de IBKR', () => {
    expect(parseIbDate('20260115').toISOString()).toBe('2026-01-15T00:00:00.000Z');
    expect(parseIbDate('2026-01-15;09:30:00').toISOString()).toBe('2026-01-15T09:30:00.000Z');
    expect(parseIbDate('')).toBeNull();
    expect(parseIbDate('basura')).toBeNull();
  });

  test('parseFlexStatus lee errores', () => {
    expect(parseFlexStatus(inProgress)).toMatchObject({ status: 'Warn', errorCode: '1019' });
    expect(parseFlexStatus(xml)).toBeNull();
  });

  test('el token cifrado se recupera y no queda en claro', () => {
    const boxed = encrypt('abc123TOKEN');
    expect(boxed).not.toContain('abc123TOKEN');
    expect(decrypt(boxed)).toBe('abc123TOKEN');
    expect(encrypt('abc123TOKEN')).not.toBe(boxed);
  });
});

describe('fetchFlexStatement', () => {
  const noWait = () => Promise.resolve();

  test('pide el reporte, reintenta mientras se genera y lo devuelve', async () => {
    const fetchImpl = jest.fn().mockReturnValueOnce(ok(sendOk)).mockReturnValueOnce(ok(inProgress)).mockReturnValueOnce(ok(xml));
    const result = await fetchFlexStatement({ token: 'TOK', queryId: '42' }, { fetchImpl, wait: noWait });
    expect(result).toBe(xml);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(fetchImpl.mock.calls[0][0]).toContain('/SendRequest?t=TOK&q=42&v=3');
    expect(fetchImpl.mock.calls[2][0]).toContain('/GetStatement?t=TOK&q=REF1&v=3');
    expect(fetchImpl.mock.calls[0][1].headers['User-Agent']).toBeDefined();
  });

  test('token inválido da un mensaje en español', async () => {
    const fail = `<FlexStatementResponse><Status>Fail</Status><ErrorCode>1015</ErrorCode><ErrorMessage>Token is invalid.</ErrorMessage></FlexStatementResponse>`;
    const fetchImpl = jest.fn().mockReturnValue(ok(fail));
    await expect(fetchFlexStatement({ token: 'X', queryId: '1' }, { fetchImpl, wait: noWait })).rejects.toThrow('token de IBKR no es válido');
  });

  test('no sigue URLs fuera de interactivebrokers.com', async () => {
    const evil = sendOk.replace(/<Url>.*<\/Url>/, '<Url>https://evil.example.com/steal</Url>');
    const fetchImpl = jest.fn().mockReturnValueOnce(ok(evil)).mockReturnValueOnce(ok(xml));
    await fetchFlexStatement({ token: 'TOK', queryId: '42' }, { fetchImpl, wait: noWait });
    expect(fetchImpl.mock.calls[1][0]).toMatch(/^https:\/\/ndcdyn\.interactivebrokers\.com\//);
  });

  test('sin internet da un mensaje claro', async () => {
    const fetchImpl = jest.fn().mockRejectedValue(new TypeError('fetch failed'));
    await expect(fetchFlexStatement({ token: 'T', queryId: '1' }, { fetchImpl, wait: noWait })).rejects.toMatchObject({ code: 'NETWORK' });
  });

  test('se rinde si nunca termina', async () => {
    const fetchImpl = jest.fn().mockReturnValueOnce(ok(sendOk)).mockReturnValue(ok(inProgress));
    await expect(fetchFlexStatement({ token: 'T', queryId: '1' }, { fetchImpl, wait: noWait, attempts: 3 })).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
});
