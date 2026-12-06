import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@store/index';
import Card, { CardHeader, CardBody } from '@components/Card';
import Button from '@components/Button';
import Input from '@components/Input';
import { api, apiError } from '@services/api';

type Plan = 'free' | 'premium' | 'elite';
type Role = 'user' | 'admin' | 'editor' | 'moderator';

interface User {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  lastLogin?: string | null;
}

const emptyForm = { name: '', email: '', password: '', role: 'user' as Role, plan: 'free' as Plan };

const formatDate = (d?: string | null) => (d ? new Date(d).toLocaleString('es-MX') : '—');

const UserManagement: React.FC = () => {
  const myId = useSelector((state: RootState) => state.auth.user?.id);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ users: User[] }>('/users');
      setUsers(res.data.users);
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

  const update = async (id: string, changes: Partial<Pick<User, 'plan' | 'role' | 'isActive'>>) => {
    try {
      const res = await api.put<{ user: User }>(`/users/${id}`, changes);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...res.data.user } : u)));
      flash('✅ Cambios guardados');
    } catch (err) {
      setError(apiError(err));
    }
  };

  const remove = async (user: User) => {
    if (!window.confirm(`¿Eliminar a ${user.name}? No se puede deshacer.`)) return;
    try {
      await api.delete(`/users/${user.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      flash('🗑️ Usuario eliminado');
    } catch (err) {
      setError(apiError(err));
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users', form);
      setForm(emptyForm);
      setShowForm(false);
      flash('✅ Usuario creado');
      await load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
    const matchesPlan = filterPlan === 'all' || user.plan === filterPlan;
    return matchesSearch && matchesPlan;
  });

  const stats = {
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    premium: users.filter((u) => u.plan !== 'free').length,
    admins: users.filter((u) => u.role === 'admin').length,
  };

  const selectClass = 'px-2 py-1 bg-dark-600 border border-dark-500 rounded text-xs text-dark-100';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-dark-100 mb-2">👥 Gestión de Usuarios</h1>
          <p className="text-dark-400">Administra permisos, planes y estado de usuarios</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>➕ Nuevo Usuario</Button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
      {notice && (
        <div className="p-4 bg-accent-500/10 border border-accent-500/20 rounded-lg text-accent-400 text-sm">
          {notice}
        </div>
      )}

      {/* New user form */}
      {showForm && (
        <Card>
          <CardHeader title="Crear Usuario" icon="🧑" />
          <form onSubmit={create} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nombre"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <Input
                label="Contraseña (mín. 6)"
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-dark-300 text-sm font-medium mb-2">Rol</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                  className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100"
                >
                  <option value="user">Usuario</option>
                  <option value="moderator">Moderador</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div>
                <label className="block text-dark-300 text-sm font-medium mb-2">Plan</label>
                <select
                  value={form.plan}
                  onChange={(e) => setForm({ ...form, plan: e.target.value as Plan })}
                  className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100"
                >
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                  <option value="elite">Elite</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" loading={saving}>
                Crear Usuario
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Usuarios Totales', value: stats.total, icon: '👥' },
          { label: 'Activos', value: stats.active, icon: '🟢' },
          { label: 'Premium / Elite', value: stats.premium, icon: '💎' },
          { label: 'Administradores', value: stats.admins, icon: '⚙️' },
        ].map((stat, i) => (
          <Card key={i} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-dark-100 mt-1">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4">
        <Input
          placeholder="Buscar por nombre o email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          icon="🔍"
          className="flex-1"
        />
        <select
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
          className="px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100 min-w-32"
        >
          <option value="all">Todos los planes</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
          <option value="elite">Elite</option>
        </select>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader title="Usuarios Registrados" icon="📋" subtitle={`${filteredUsers.length} usuarios`} />
        <CardBody>
          {loading ? (
            <p className="text-dark-400">Cargando...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-700">
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Nombre</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Plan</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Rol</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Estado</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Última Sesión</th>
                    <th className="text-left py-3 px-4 text-dark-400 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const isMe = user.id === myId;
                    return (
                      <tr key={user.id} className="border-b border-dark-700 hover:bg-dark-700/50 transition">
                        <td className="py-3 px-4 text-dark-100">
                          {user.name} {isMe && <span className="text-xs text-primary-400">(tú)</span>}
                        </td>
                        <td className="py-3 px-4 text-dark-400">{user.email}</td>
                        <td className="py-3 px-4">
                          <select
                            value={user.plan}
                            onChange={(e) => update(user.id, { plan: e.target.value as Plan })}
                            className={selectClass}
                          >
                            <option value="free">Free</option>
                            <option value="premium">Premium</option>
                            <option value="elite">Elite</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={user.role}
                            disabled={isMe}
                            onChange={(e) => update(user.id, { role: e.target.value as Role })}
                            className={selectClass}
                          >
                            <option value="user">Usuario</option>
                            <option value="moderator">Moderador</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              user.isActive ? 'bg-accent-500/20 text-accent-400' : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {user.isActive ? '🟢 Activo' : '🔴 Inactivo'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-dark-400 text-xs">{formatDate(user.lastLogin)}</td>
                        <td className="py-3 px-4">
                          {!isMe && (
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                title={user.isActive ? 'Desactivar' : 'Activar'}
                                onClick={() => update(user.id, { isActive: !user.isActive })}
                              >
                                {user.isActive ? '⏹️' : '▶️'}
                              </Button>
                              <Button variant="ghost" size="sm" title="Eliminar" onClick={() => remove(user)}>
                                🗑️
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default UserManagement;
