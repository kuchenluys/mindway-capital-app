import React, { useCallback, useEffect, useState } from 'react';
import Card, { CardHeader } from '@components/Card';
import Button from '@components/Button';
import Input from '@components/Input';
import TradingViewChart from '@components/TradingViewChart';
import MarketData from '@components/MarketData';
import TechnicalAnalysis from '@components/TechnicalAnalysis';
import { api, apiError } from '@services/api';

interface Position {
  id: string;
  symbol: string;
  type: 'long' | 'short';
  entryPrice: string | number;
  stopLoss: string | number;
  takeProfit: string | number;
  exitPrice?: string | number | null;
  pips?: number | null;
  profitLoss?: string | number | null;
  status: 'open' | 'closed' | 'pending';
  notes?: string | null;
  openedAt?: string;
  createdAt?: string;
}

interface Stats {
  openPositions: number;
  totalTrades: number;
  winRate: string;
  totalPips: number;
  riskReward: string;
}

const emptyForm = { symbol: '', type: 'long' as 'long' | 'short', entry: '', stop: '', tp: '', notes: '' };

const Inversiones: React.FC = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [exitPrice, setExitPrice] = useState('');

  const load = useCallback(async () => {
    try {
      const [pos, st] = await Promise.all([api.get<Position[]>('/positions'), api.get<Stats>('/positions/stats')]);
      setPositions(pos.data);
      setStats(st.data);
      setError(null);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/positions', {
        symbol: formData.symbol.trim().toUpperCase(),
        type: formData.type,
        entryPrice: parseFloat(formData.entry),
        stopLoss: parseFloat(formData.stop),
        takeProfit: parseFloat(formData.tp),
        notes: formData.notes || undefined,
      });
      setFormData(emptyForm);
      setShowForm(false);
      flash('✅ Posición guardada');
      await load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async (id: string) => {
    if (!exitPrice) return;
    try {
      await api.post(`/positions/${id}/close`, { exitPrice: parseFloat(exitPrice) });
      setClosingId(null);
      setExitPrice('');
      flash('✅ Posición cerrada');
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar esta posición? No se puede deshacer.')) return;
    try {
      await api.delete(`/positions/${id}`);
      flash('🗑️ Posición eliminada');
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-dark-100 mb-2">💰 Mis Inversiones</h1>
        <p className="text-dark-400">Gestiona tus posiciones de trading</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
      {notice && (
        <div className="p-4 bg-accent-500/10 border border-accent-500/20 rounded-lg text-accent-400 text-sm">{notice}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Posiciones Abiertas', value: stats?.openPositions ?? 0, icon: '📊' },
          { label: 'Pips (cerradas)', value: `${stats?.totalPips ?? 0} pips`, icon: '📈' },
          { label: 'Win Rate', value: stats?.winRate ?? '0%', icon: '🎯' },
          { label: 'Risk/Reward', value: stats?.riskReward ?? '—', icon: '⚖️' },
        ].map((stat, i) => (
          <Card key={i} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-dark-100 mt-1">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* TradingView Chart */}
      <div>
        <h2 className="text-2xl font-bold text-dark-100 mb-4">📊 Gráfico de XAUUSD</h2>
        <TradingViewChart symbol="XAUUSD" interval="15" height={500} />
      </div>

      {/* Market Data & Technical Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MarketData symbol="XAUUSD" />
        <TechnicalAnalysis symbol="XAUUSD" />
      </div>

      {/* Add Position Button */}
      <Button onClick={() => setShowForm(!showForm)} size="lg">
        ➕ Nueva Posición
      </Button>

      {/* New Position Form */}
      {showForm && (
        <Card>
          <CardHeader title="Abrir Nueva Posición" icon="🎯" />
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Símbolo"
                placeholder="XAUUSD"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                required
              />
              <div>
                <label className="block text-dark-300 text-sm font-medium mb-2">Tipo</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'long' | 'short' })}
                  className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100"
                >
                  <option value="long">📈 Long</option>
                  <option value="short">📉 Short</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Input
                label="Entrada"
                type="number"
                step="any"
                placeholder="2450"
                value={formData.entry}
                onChange={(e) => setFormData({ ...formData, entry: e.target.value })}
                required
              />
              <Input
                label="Stop Loss"
                type="number"
                step="any"
                placeholder="2470"
                value={formData.stop}
                onChange={(e) => setFormData({ ...formData, stop: e.target.value })}
                required
              />
              <Input
                label="Take Profit"
                type="number"
                step="any"
                placeholder="2420"
                value={formData.tp}
                onChange={(e) => setFormData({ ...formData, tp: e.target.value })}
                required
              />
            </div>

            <Input
              label="Notas (opcional)"
              placeholder="Motivo de la entrada, estrategia..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />

            <div className="flex gap-3">
              <Button type="submit" size="lg" loading={saving}>
                Guardar Posición
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Positions Table */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-dark-100">📋 Mis Posiciones</h2>
        {loading && <p className="text-dark-400">Cargando...</p>}
        {!loading && positions.length === 0 && (
          <Card>
            <p className="text-dark-400 text-center py-6">
              Todavía no tienes posiciones. Pulsa <strong>➕ Nueva Posición</strong> para registrar la primera.
            </p>
          </Card>
        )}
        {positions.map((pos) => {
          const pips = pos.pips ?? 0;
          const date = (pos.openedAt || pos.createdAt || '').split('T')[0];
          return (
            <Card key={pos.id} hover>
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <div className="text-xl font-bold text-dark-100">{pos.symbol}</div>
                    <span
                      className={`text-sm px-3 py-1 rounded-full ${
                        pos.type === 'long' ? 'bg-accent-500/20 text-accent-400' : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {pos.type === 'long' ? '📈 LONG' : '📉 SHORT'}
                    </span>
                    <span
                      className={`text-sm px-3 py-1 rounded-full ${
                        pos.status === 'open' ? 'bg-accent-500/20 text-accent-400' : 'bg-dark-700 text-dark-400'
                      }`}
                    >
                      {pos.status === 'open' ? '🟢 Abierta' : '⚪ Cerrada'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-dark-400">
                    <div>
                      Entrada: <span className="text-dark-100 font-medium">{Number(pos.entryPrice)}</span>
                    </div>
                    <div>
                      Stop: <span className="text-dark-100 font-medium">{Number(pos.stopLoss)}</span>
                    </div>
                    <div>
                      TP: <span className="text-dark-100 font-medium">{Number(pos.takeProfit)}</span>
                    </div>
                    <div>
                      Salida:{' '}
                      <span className="text-dark-100 font-medium">
                        {pos.exitPrice != null ? Number(pos.exitPrice) : '—'}
                      </span>
                    </div>
                  </div>
                  {pos.notes && <p className="text-xs text-dark-400 mt-2">📝 {pos.notes}</p>}

                  {closingId === pos.id && (
                    <div className="flex items-end gap-2 mt-3">
                      <Input
                        label="Precio de salida"
                        type="number"
                        step="any"
                        value={exitPrice}
                        onChange={(e) => setExitPrice(e.target.value)}
                        autoFocus
                      />
                      <Button size="sm" onClick={() => handleClose(pos.id)} disabled={!exitPrice}>
                        Confirmar cierre
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setClosingId(null)}>
                        Cancelar
                      </Button>
                    </div>
                  )}
                </div>
                <div className="text-right space-y-2">
                  {pos.status === 'closed' ? (
                    <div className={`text-2xl font-bold ${pips >= 0 ? 'text-accent-400' : 'text-red-400'}`}>
                      {pips >= 0 ? '+' : ''}
                      {pips} pips
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setClosingId(pos.id);
                        setExitPrice('');
                      }}
                    >
                      Cerrar posición
                    </Button>
                  )}
                  <p className="text-xs text-dark-400">{date}</p>
                  <button className="text-xs text-red-400 hover:underline" onClick={() => handleDelete(pos.id)}>
                    Eliminar
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Inversiones;
