import React, { useCallback, useEffect, useState } from 'react';
import Card, { CardHeader, CardBody } from '@components/Card';
import Button from '@components/Button';
import { api, apiError } from '@services/api';

type Num = string | number | null;

interface AccountSummary {
  accountId: string;
  currency: string | null;
  cash: number | null;
  totalEquity: number | null;
  reportDate: string | null;
}

interface Status {
  connected: boolean;
  tokenMasked?: string;
  queryId?: string;
  lastSyncAt?: string | null;
  lastError?: string | null;
  accounts?: AccountSummary[];
}

interface Position {
  id: string;
  accountId: string | null;
  symbol: string;
  description: string | null;
  assetCategory: string | null;
  currency: string | null;
  quantity: Num;
  markPrice: Num;
  positionValue: Num;
  costBasisPrice: Num;
  unrealizedPnl: Num;
}

interface Trade {
  id: string;
  tradeId: string;
  dateTime: string | null;
  symbol: string;
  assetCategory: string | null;
  currency: string | null;
  buySell: string | null;
  quantity: Num;
  price: Num;
  commission: Num;
  realizedPnl: Num;
}

const n = (v: Num | undefined) => (v == null || v === '' ? null : Number(v));
const fmt = (v: Num | undefined, digits = 2) => {
  const x = n(v);
  return x == null ? '—' : x.toLocaleString('es-MX', { minimumFractionDigits: digits, maximumFractionDigits: digits });
};
const qty = (v: Num | undefined) => {
  const x = n(v);
  return x == null ? '—' : x.toLocaleString('es-MX', { maximumFractionDigits: 4 });
};
const pnlClass = (v: Num | undefined) => {
  const x = n(v);
  if (x == null || x === 0) return 'text-dark-300';
  return x > 0 ? 'text-green-400' : 'text-red-400';
};

const inputClass = 'w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-dark-100';

const InteractiveBrokers: React.FC = () => {
  const [status, setStatus] = useState<Status>({ connected: false });
  const [positions, setPositions] = useState<Position[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [form, setForm] = useState({ token: '', queryId: '' });
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<'save' | 'sync' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ status: Status; positions: Position[]; trades: Trade[] }>('/broker/ibkr/data');
      setStatus(res.data.status);
      setPositions(res.data.positions);
      setTrades(res.data.trades);
      setForm((f) => ({ ...f, queryId: res.data.status.queryId || f.queryId }));
    } catch (err) {
      setError(apiError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setBusy('save');
    setError(null);
    try {
      const res = await api.put<Status>('/broker/ibkr', form);
      setStatus(res.data);
      setForm({ token: '', queryId: res.data.queryId || '' });
      setEditing(false);
      setNotice('Datos guardados. Ahora pulsa "Sincronizar ahora".');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(null);
    }
  };

  const syncNow = async () => {
    setBusy('sync');
    setError(null);
    setNotice('Pidiendo tu reporte a Interactive Brokers… puede tardar hasta un minuto.');
    try {
      const res = await api.post<Status & { imported: { positions: number; trades: number } }>('/broker/ibkr/sync', null, {
        timeout: 120000,
      });
      setNotice(`Listo: ${res.data.imported.positions} posiciones y ${res.data.imported.trades} operaciones leídas.`);
      await load();
    } catch (err) {
      setNotice(null);
      setError(apiError(err));
      await load();
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    if (!window.confirm('¿Desconectar Interactive Brokers y borrar los datos importados?')) return;
    try {
      await api.delete('/broker/ibkr');
      setForm({ token: '', queryId: '' });
      setNotice('Conexión eliminada.');
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const accounts = status.accounts || [];
  const totalEquity = accounts.reduce((s, a) => s + (a.totalEquity ?? 0), 0);
  const totalCash = accounts.reduce((s, a) => s + (a.cash ?? 0), 0);
  const unrealized = positions.reduce((s, p) => s + (n(p.unrealizedPnl) ?? 0), 0);
  const realized = trades.reduce((s, t) => s + (n(t.realizedPnl) ?? 0), 0);
  const baseCurrency = accounts[0]?.currency || 'USD';
  const showForm = !status.connected || editing;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-dark-100 mb-2">🏦 Interactive Brokers</h1>
        <p className="text-dark-400">Trae tus posiciones, operaciones y saldo de IBKR (solo lectura: no puede operar tu cuenta)</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex justify-between gap-4">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
      {notice && (
        <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg text-primary-400 text-sm flex justify-between gap-4">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)}>✕</button>
        </div>
      )}

      {/* Conexión */}
      <Card>
        <CardHeader
          title="Conexión"
          icon="🔑"
          subtitle={
            status.connected
              ? `Token ${status.tokenMasked} · Query ID ${status.queryId} · ${
                  status.lastSyncAt ? `Última sincronización: ${new Date(status.lastSyncAt).toLocaleString('es-MX')}` : 'Aún sin sincronizar'
                }`
              : 'Sin conectar'
          }
        />
        <CardBody>
          {status.lastError && (
            <p className="text-sm text-red-400 mb-4">Último intento falló: {status.lastError}</p>
          )}

          {showForm && (
            <>
              <details className="mb-4 text-sm text-dark-300" open={!status.connected}>
                <summary className="cursor-pointer text-dark-200 font-medium mb-2">¿Cómo obtengo el token y el Query ID? (una sola vez)</summary>
                <ol className="list-decimal ml-5 space-y-1">
                  <li>Entra a tu portal de IBKR → <b>Rendimiento e informes → Flex Queries</b>.</li>
                  <li>
                    Crea una <b>Activity Flex Query</b> con las secciones: <b>Open Positions</b>, <b>Trades</b>,{' '}
                    <b>Cash Report</b> y <b>Net Asset Value (NAV) in Base</b>. Formato: <b>XML</b>. Periodo: el que quieras
                    (por ejemplo, Year to Date).
                  </li>
                  <li>Guárdala y abre su ícono de información (ⓘ): ahí está el <b>Query ID</b> (un número).</li>
                  <li>
                    En <b>Configuración → Flex Web Service</b>, actívalo y genera un <b>token</b>. Cópialo aquí.
                  </li>
                </ol>
              </details>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Token del Flex Web Service</label>
                  <input
                    type="password"
                    autoComplete="off"
                    value={form.token}
                    onChange={(e) => setForm({ ...form, token: e.target.value })}
                    placeholder={status.connected ? 'Déjalo vacío para conservar el actual' : 'Pega aquí tu token'}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Query ID</label>
                  <input
                    inputMode="numeric"
                    value={form.queryId}
                    onChange={(e) => setForm({ ...form, queryId: e.target.value })}
                    placeholder="123456"
                    className={inputClass}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={save} loading={busy === 'save'} disabled={busy !== null}>
                    Guardar
                  </Button>
                  {editing && (
                    <Button variant="ghost" onClick={() => setEditing(false)}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-xs text-dark-500 mt-3">Tu token se guarda cifrado y nunca se vuelve a mostrar completo.</p>
            </>
          )}

          {status.connected && !editing && (
            <div className="flex flex-wrap gap-3">
              <Button onClick={syncNow} loading={busy === 'sync'} disabled={busy !== null}>
                🔄 Sincronizar ahora
              </Button>
              <Button variant="secondary" onClick={() => setEditing(true)} disabled={busy !== null}>
                Cambiar token / Query ID
              </Button>
              <Button variant="danger" onClick={disconnect} disabled={busy !== null}>
                Desconectar
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Patrimonio total', value: accounts.length ? `${fmt(totalEquity)} ${baseCurrency}` : '—', icon: '💼' },
          { label: 'Efectivo', value: accounts.length ? `${fmt(totalCash)} ${baseCurrency}` : '—', icon: '💵' },
          { label: 'P&L no realizado', value: fmt(unrealized), icon: '📈', cls: pnlClass(unrealized) },
          { label: 'P&L realizado (periodo)', value: fmt(realized), icon: '✅', cls: pnlClass(realized) },
        ].map((s) => (
          <Card key={s.label} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.cls || 'text-dark-100'}`}>{s.value}</p>
              </div>
              <span className="text-3xl">{s.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Posiciones */}
      <Card>
        <CardHeader title={`Posiciones abiertas (${positions.length})`} icon="📊" />
        <CardBody>
          {positions.length === 0 ? (
            <p className="text-dark-400 text-sm">Sin posiciones todavía. Conecta tu cuenta y sincroniza.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-dark-400 border-b border-dark-700">
                    <th className="py-2 pr-4">Símbolo</th>
                    <th className="py-2 pr-4">Tipo</th>
                    <th className="py-2 pr-4 text-right">Cantidad</th>
                    <th className="py-2 pr-4 text-right">Costo prom.</th>
                    <th className="py-2 pr-4 text-right">Precio</th>
                    <th className="py-2 pr-4 text-right">Valor</th>
                    <th className="py-2 pr-4 text-right">P&L no realizado</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => (
                    <tr key={p.id} className="border-b border-dark-800 text-dark-200">
                      <td className="py-2 pr-4">
                        <div className="font-semibold text-dark-100">{p.symbol}</div>
                        {p.description && <div className="text-xs text-dark-500">{p.description}</div>}
                      </td>
                      <td className="py-2 pr-4">{p.assetCategory || '—'}</td>
                      <td className="py-2 pr-4 text-right">{qty(p.quantity)}</td>
                      <td className="py-2 pr-4 text-right">{fmt(p.costBasisPrice)}</td>
                      <td className="py-2 pr-4 text-right">{fmt(p.markPrice)}</td>
                      <td className="py-2 pr-4 text-right">
                        {fmt(p.positionValue)} <span className="text-xs text-dark-500">{p.currency}</span>
                      </td>
                      <td className={`py-2 pr-4 text-right font-semibold ${pnlClass(p.unrealizedPnl)}`}>{fmt(p.unrealizedPnl)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Operaciones */}
      <Card>
        <CardHeader title={`Historial de operaciones (${trades.length})`} icon="🧾" />
        <CardBody>
          {trades.length === 0 ? (
            <p className="text-dark-400 text-sm">Sin operaciones todavía.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-dark-400 border-b border-dark-700">
                    <th className="py-2 pr-4">Fecha</th>
                    <th className="py-2 pr-4">Símbolo</th>
                    <th className="py-2 pr-4">Lado</th>
                    <th className="py-2 pr-4 text-right">Cantidad</th>
                    <th className="py-2 pr-4 text-right">Precio</th>
                    <th className="py-2 pr-4 text-right">Comisión</th>
                    <th className="py-2 pr-4 text-right">P&L realizado</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((t) => (
                    <tr key={t.id} className="border-b border-dark-800 text-dark-200">
                      <td className="py-2 pr-4 whitespace-nowrap">
                        {t.dateTime ? new Date(t.dateTime).toLocaleString('es-MX', { timeZone: 'UTC' }) : '—'}
                      </td>
                      <td className="py-2 pr-4 font-semibold text-dark-100">{t.symbol}</td>
                      <td className={`py-2 pr-4 ${t.buySell === 'SELL' ? 'text-red-400' : 'text-green-400'}`}>
                        {t.buySell === 'SELL' ? 'Venta' : t.buySell === 'BUY' ? 'Compra' : t.buySell || '—'}
                      </td>
                      <td className="py-2 pr-4 text-right">{qty(t.quantity)}</td>
                      <td className="py-2 pr-4 text-right">
                        {fmt(t.price)} <span className="text-xs text-dark-500">{t.currency}</span>
                      </td>
                      <td className="py-2 pr-4 text-right">{fmt(t.commission)}</td>
                      <td className={`py-2 pr-4 text-right font-semibold ${pnlClass(t.realizedPnl)}`}>{fmt(t.realizedPnl)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default InteractiveBrokers;
