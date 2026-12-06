import React, { useCallback, useEffect, useState } from 'react';
import Card, { CardHeader, CardBody } from '@components/Card';
import Button from '@components/Button';
import Input from '@components/Input';
import { api, apiError } from '@services/api';

interface Goal {
  id: string;
  title: string;
  category: string;
  target?: string | null;
  progress: number;
  dueDate?: string | null;
  completed: boolean;
}

interface Habit {
  id: string;
  title: string;
  icon: string;
  duration?: string | null;
  lastDoneOn?: string | null;
  streak: number;
}

const CATEGORIES = [
  { name: 'Lectura', icon: '📚' },
  { name: 'Mindfulness', icon: '🧘' },
  { name: 'Idiomas', icon: '🗣️' },
  { name: 'Fitness', icon: '💪' },
  { name: 'Finanzas', icon: '💰' },
  { name: 'General', icon: '🎯' },
];

// Fecha local de hoy en formato AAAA-MM-DD
const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const emptyGoal = { title: '', category: 'General', target: '', dueDate: '' };
const emptyHabit = { title: '', icon: '✅', duration: '' };

const selectClass = 'w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100';

const Personal: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [goalForm, setGoalForm] = useState(emptyGoal);
  const [habitForm, setHabitForm] = useState(emptyHabit);
  const [filter, setFilter] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [g, h] = await Promise.all([
        api.get<Goal[]>('/personal/goals'),
        api.get<Habit[]>('/personal/habits'),
      ]);
      setGoals(g.data);
      setHabits(h.data);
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

  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api.post('/personal/goals', goalForm);
      setGoalForm(emptyGoal);
      setShowGoalForm(false);
    });
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api.post('/personal/habits', habitForm);
      setHabitForm(emptyHabit);
      setShowHabitForm(false);
    });
  };

  const updateGoal = (goal: Goal, changes: Partial<Goal>) =>
    run(() => api.put(`/personal/goals/${goal.id}`, changes));

  const removeGoal = (goal: Goal) => {
    if (window.confirm(`¿Eliminar el objetivo "${goal.title}"?`)) run(() => api.delete(`/personal/goals/${goal.id}`));
  };

  const removeHabit = (habit: Habit) => {
    if (window.confirm(`¿Eliminar el hábito "${habit.title}"?`)) run(() => api.delete(`/personal/habits/${habit.id}`));
  };

  const markDone = (habit: Habit) =>
    run(() => api.post(`/personal/habits/${habit.id}/done`, { today: todayLocal() }));

  const today = todayLocal();
  const visibleGoals = filter ? goals.filter((g) => g.category === filter) : goals;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-dark-100 mb-2">🧠 Desarrollo Personal</h1>
        <p className="text-dark-400">Crece en consciencia y alcanza tus objetivos</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Objetivos Completados', value: goals.filter((g) => g.completed).length, icon: '🏆' },
          { label: 'En Progreso', value: goals.filter((g) => !g.completed).length, icon: '⏳' },
          { label: 'Mejor Racha', value: `${bestStreak} días`, icon: '🔥' },
        ].map((stat, i) => (
          <Card key={i} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-dark-100 mt-1">{stat.value}</p>
              </div>
              <span className="text-4xl">{stat.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Categories (filtro) */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => setFilter(filter === cat.name ? null : cat.name)}
            className={`rounded-lg border p-3 text-center transition ${
              filter === cat.name
                ? 'border-primary-500 bg-primary-500/10'
                : 'border-dark-700 bg-dark-800 hover:border-dark-500'
            }`}
          >
            <div className="text-3xl mb-1">{cat.icon}</div>
            <p className="text-xs font-medium text-dark-100">{cat.name}</p>
          </button>
        ))}
      </div>

      {/* Goals */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-dark-100">
            🎯 Mis Objetivos {filter && <span className="text-base text-dark-400">· {filter}</span>}
          </h2>
          <Button onClick={() => setShowGoalForm(!showGoalForm)}>➕ Nuevo Objetivo</Button>
        </div>

        {showGoalForm && (
          <Card className="mb-4">
            <form onSubmit={addGoal} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Objetivo"
                  placeholder="Leer 12 libros"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  required
                />
                <div>
                  <label className="block text-dark-300 text-sm font-medium mb-2">Categoría</label>
                  <select
                    value={goalForm.category}
                    onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}
                    className={selectClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Meta (opcional)"
                  placeholder="12 libros, 60 días..."
                  value={goalForm.target}
                  onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })}
                />
                <Input
                  label="Fecha límite (opcional)"
                  type="date"
                  value={goalForm.dueDate}
                  onChange={(e) => setGoalForm({ ...goalForm, dueDate: e.target.value })}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit">Guardar Objetivo</Button>
                <Button type="button" variant="ghost" onClick={() => setShowGoalForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </Card>
        )}

        <div className="space-y-3">
          {loading && <p className="text-dark-400">Cargando...</p>}
          {!loading && visibleGoals.length === 0 && (
            <Card>
              <p className="text-dark-400 text-center py-4">
                Aún no hay objetivos{filter ? ` en ${filter}` : ''}. Pulsa <strong>➕ Nuevo Objetivo</strong>.
              </p>
            </Card>
          )}
          {visibleGoals.map((goal) => (
            <Card key={goal.id} hover>
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  title={goal.completed ? 'Marcar como pendiente' : 'Marcar como completado'}
                  onClick={() => updateGoal(goal, { completed: !goal.completed, progress: goal.completed ? goal.progress : 100 })}
                  className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition ${
                    goal.completed ? 'bg-accent-500 border-accent-500' : 'border-dark-600 hover:border-accent-500'
                  }`}
                >
                  {goal.completed && <span className="text-white font-bold">✓</span>}
                </button>

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3
                        className={`font-bold text-lg ${
                          goal.completed ? 'line-through text-dark-400' : 'text-dark-100'
                        }`}
                      >
                        {goal.title}
                      </h3>
                      <p className="text-sm text-dark-400">{goal.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs bg-primary-500/20 text-primary-400 px-2 py-1 rounded">
                        {goal.progress}%
                      </span>
                      <button
                        type="button"
                        className="text-xs text-red-400 hover:underline"
                        onClick={() => removeGoal(goal)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    defaultValue={goal.progress}
                    onMouseUp={(e) => updateGoal(goal, { progress: Number((e.target as HTMLInputElement).value) })}
                    onTouchEnd={(e) => updateGoal(goal, { progress: Number((e.target as HTMLInputElement).value) })}
                    onKeyUp={(e) => updateGoal(goal, { progress: Number((e.target as HTMLInputElement).value) })}
                    className="w-full mb-2 accent-yellow-500"
                    aria-label="Progreso"
                  />

                  <div className="flex justify-between text-xs text-dark-400">
                    <span>Meta: {goal.target || '—'}</span>
                    <span>Fecha: {goal.dueDate || '—'}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Daily Habits */}
      <Card>
        <div className="flex items-center justify-between">
          <CardHeader title="Hábitos Diarios" icon="🔄" subtitle="Marca lo que hiciste hoy y mantén tu racha" />
          <Button size="sm" onClick={() => setShowHabitForm(!showHabitForm)}>
            ➕ Nuevo Hábito
          </Button>
        </div>
        <CardBody>
          {showHabitForm && (
            <form onSubmit={addHabit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end mb-4">
              <Input
                label="Hábito"
                placeholder="Meditación"
                value={habitForm.title}
                onChange={(e) => setHabitForm({ ...habitForm, title: e.target.value })}
                required
              />
              <Input
                label="Ícono"
                placeholder="🧘"
                maxLength={4}
                value={habitForm.icon}
                onChange={(e) => setHabitForm({ ...habitForm, icon: e.target.value })}
              />
              <Input
                label="Duración (opcional)"
                placeholder="20 min"
                value={habitForm.duration}
                onChange={(e) => setHabitForm({ ...habitForm, duration: e.target.value })}
              />
              <Button type="submit">Guardar</Button>
            </form>
          )}

          <div className="space-y-3">
            {!loading && habits.length === 0 && (
              <p className="text-dark-400 text-center py-2">Agrega tu primer hábito con ➕ Nuevo Hábito.</p>
            )}
            {habits.map((habit) => {
              const doneToday = habit.lastDoneOn === today;
              return (
                <div key={habit.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{habit.icon}</span>
                    <div>
                      <p className="font-medium text-dark-100">{habit.title}</p>
                      <p className="text-xs text-dark-400">
                        {habit.duration ? `${habit.duration} · ` : ''}🔥 {habit.streak} días seguidos
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant={doneToday ? 'secondary' : 'ghost'}
                      size="sm"
                      disabled={doneToday}
                      onClick={() => markDone(habit)}
                    >
                      {doneToday ? '✓ Hecho hoy' : '✓ Hecho'}
                    </Button>
                    <button
                      type="button"
                      className="text-xs text-red-400 hover:underline"
                      onClick={() => removeHabit(habit)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default Personal;
