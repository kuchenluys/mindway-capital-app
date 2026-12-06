import React, { useCallback, useEffect, useState } from 'react';
import Card, { CardHeader, CardBody } from '@components/Card';
import Button from '@components/Button';
import { api, apiError } from '@services/api';

interface MetricLog {
  id: string;
  date: string;
  weight: string | number | null;
  sleep: string | number | null;
  energy: number | null;
  mood: number | null;
  notes?: string | null;
}

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const avg = (values: (number | null)[], digits: number) => {
  const nums = values.filter((v): v is number => v != null && !Number.isNaN(v));
  return nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(digits) : '—';
};

const show = (v: string | number | null | undefined, unit: string) => (v == null ? '—' : `${Number(v)}${unit}`);

const Biohacking: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [newMetric, setNewMetric] = useState({
    date: todayLocal(),
    weight: '',
    sleep: '',
    energy: '5',
    mood: '5',
    notes: '',
  });

  const load = useCallback(async () => {
    try {
      const res = await api.get<MetricLog[]>('/personal/health-metrics');
      setMetrics(res.data);
      setError(null);
    } catch (err) {
      setError(apiError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddMetric = async () => {
    if (!newMetric.weight && !newMetric.sleep) {
      setError('Escribe al menos el peso o las horas de sueño.');
      return;
    }
    try {
      await api.post('/personal/health-metrics', {
        date: newMetric.date,
        weight: newMetric.weight ? parseFloat(newMetric.weight) : null,
        sleep: newMetric.sleep ? parseFloat(newMetric.sleep) : null,
        energy: parseInt(newMetric.energy),
        mood: parseInt(newMetric.mood),
        notes: newMetric.notes || null,
      });
      setNewMetric({ date: todayLocal(), weight: '', sleep: '', energy: '5', mood: '5', notes: '' });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const removeMetric = async (m: MetricLog) => {
    if (!window.confirm(`¿Eliminar el registro del ${m.date}?`)) return;
    try {
      await api.delete(`/personal/health-metrics/${m.id}`);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const currentMetric = metrics[0];
  const stats = {
    avgWeight: avg(metrics.map((m) => (m.weight == null ? null : Number(m.weight))), 1),
    avgSleep: avg(metrics.map((m) => (m.sleep == null ? null : Number(m.sleep))), 1),
    avgEnergy: avg(metrics.map((m) => m.energy), 1),
    avgMood: avg(metrics.map((m) => m.mood), 1),
  };

  const protocols = [
    { name: 'Ayuno Intermitente', icon: '⏰', status: 'active' },
    { name: 'Cold Exposure', icon: '❄️', status: 'active' },
    { name: 'Sauna', icon: '🌡️', status: 'scheduled' },
    { name: 'Meditación Profunda', icon: '🧠', status: 'active' },
    { name: 'Suplementación', icon: '💊', status: 'active' },
    { name: 'Optimización del Sueño', icon: '🌙', status: 'active' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-dark-100 mb-2">💪 Biohacking</h1>
        <p className="text-dark-400">
          Optimiza tu cuerpo y mente para sostener la vida que estás construyendo
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Current Stats (último registro) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Peso', value: show(currentMetric?.weight, ' kg'), icon: '⚖️' },
          { label: 'Sueño', value: show(currentMetric?.sleep, ' h'), icon: '😴' },
          { label: 'Energía', value: show(currentMetric?.energy, '/10'), icon: '⚡' },
          { label: 'Ánimo', value: show(currentMetric?.mood, '/10'), icon: '😊' },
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

      {/* Add Metric */}
      <Card>
        <CardHeader title="Registrar Métricas" icon="📊" />
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <div>
              <label className="block text-sm text-dark-300 mb-1">Fecha</label>
              <input
                type="date"
                value={newMetric.date}
                onChange={(e) => setNewMetric({ ...newMetric, date: e.target.value })}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-dark-100"
              />
            </div>
            <div>
              <label className="block text-sm text-dark-300 mb-1">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newMetric.weight}
                onChange={(e) => setNewMetric({ ...newMetric, weight: e.target.value })}
                placeholder="82"
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-dark-100"
              />
            </div>
            <div>
              <label className="block text-sm text-dark-300 mb-1">Sueño (h)</label>
              <input
                type="number"
                step="0.5"
                value={newMetric.sleep}
                onChange={(e) => setNewMetric({ ...newMetric, sleep: e.target.value })}
                placeholder="8"
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-dark-100"
              />
            </div>
            <div>
              <label className="block text-sm text-dark-300 mb-1">Energía ({newMetric.energy}/10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={newMetric.energy}
                onChange={(e) => setNewMetric({ ...newMetric, energy: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm text-dark-300 mb-1">Ánimo ({newMetric.mood}/10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={newMetric.mood}
                onChange={(e) => setNewMetric({ ...newMetric, mood: e.target.value })}
                className="w-full"
              />
            </div>
          </div>
          <input
            type="text"
            value={newMetric.notes}
            onChange={(e) => setNewMetric({ ...newMetric, notes: e.target.value })}
            placeholder="Notas (opcional): ayuno 16h, sauna, suplementos..."
            className="w-full px-3 py-2 mb-4 bg-dark-700 border border-dark-600 rounded text-dark-100"
          />
          {saved && <p className="text-accent-400 text-sm mb-2">✅ Registro guardado</p>}
          <Button onClick={handleAddMetric} fullWidth>
            Guardar Métricas
          </Button>
        </CardBody>
      </Card>

      {/* Protocols */}
      <div>
        <h2 className="text-2xl font-bold text-dark-100 mb-4">🔬 Protocolos Activos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {protocols.map((protocol, i) => (
            <Card key={i} hover>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{protocol.icon}</span>
                  <div>
                    <p className="font-bold text-dark-100">{protocol.name}</p>
                    <p className={`text-xs ${protocol.status === 'active' ? 'text-accent-400' : 'text-dark-400'}`}>
                      {protocol.status === 'active' ? '🟢 Activo' : '🟡 Programado'}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  →
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Metrics History */}
      <Card>
        <CardHeader title="Historial de Métricas" icon="📈" />
        <CardBody>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {metrics.length === 0 && (
              <p className="text-dark-400 text-center py-4">Todavía no hay registros. Guarda el primero arriba.</p>
            )}
            {metrics.map((metric) => (
              <div key={metric.id} className="flex items-center justify-between p-2 hover:bg-dark-700 rounded transition">
                <div className="text-sm">
                  <p className="font-medium text-dark-100">{metric.date}</p>
                  {metric.notes && <p className="text-xs text-dark-400">📝 {metric.notes}</p>}
                </div>
                <div className="flex gap-4 text-sm text-dark-400 items-center">
                  <span>⚖️ {show(metric.weight, 'kg')}</span>
                  <span>😴 {show(metric.sleep, 'h')}</span>
                  <span>⚡ {show(metric.energy, '')}</span>
                  <span>😊 {show(metric.mood, '')}</span>
                  <button className="text-xs text-red-400 hover:underline" onClick={() => removeMetric(metric)}>
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Average Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Peso Promedio', value: `${stats.avgWeight} kg`, icon: '⚖️' },
          { label: 'Sueño Promedio', value: `${stats.avgSleep} h`, icon: '😴' },
          { label: 'Energía Promedio', value: `${stats.avgEnergy}/10`, icon: '⚡' },
          { label: 'Ánimo Promedio', value: `${stats.avgMood}/10`, icon: '😊' },
        ].map((stat, i) => (
          <Card key={i}>
            <div className="text-center">
              <span className="text-3xl block mb-2">{stat.icon}</span>
              <p className="text-xs text-dark-400 mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-dark-100">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Biohacking;
