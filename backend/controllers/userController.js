import { Op } from 'sequelize';
import User from '../models/User.js';

const ROLES = ['user', 'admin', 'editor', 'moderator'];
const PLANS = ['free', 'premium', 'elite'];

// GET /api/users  (admin) — lista con búsqueda y filtro por plan
export const listUsers = async (req, res) => {
  try {
    const { q, plan } = req.query;
    const where = {};
    if (plan && PLANS.includes(plan)) where.plan = plan;
    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { email: { [Op.iLike]: `%${q}%` } },
      ];
    }
    const users = await User.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json({ users: users.map((u) => u.toJSON()) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users  (admin) — crear un usuario
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role = 'user', plan = 'free' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, email y contraseña son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }
    if (!ROLES.includes(role) || !PLANS.includes(plan)) {
      return res.status(400).json({ message: 'Rol o plan no válido' });
    }
    const exists = await User.findOne({ where: { email: email.toLowerCase() } });
    if (exists) {
      return res.status(409).json({ message: 'Ya existe un usuario con ese email' });
    }
    const user = await User.create({ name, email: email.toLowerCase(), password, role, plan });
    res.status(201).json({ message: 'Usuario creado', user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/:id — el propio usuario o un admin
export const getUser = async (req, res) => {
  try {
    const requester = await User.findByPk(req.userId);
    if (!requester) return res.status(401).json({ message: 'No autorizado' });
    if (requester.role !== 'admin' && requester.id !== req.params.id) {
      return res.status(403).json({ message: 'No tienes permiso para esta acción' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json({ user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/:id — un admin puede cambiar rol, plan y estado;
// cualquier usuario puede cambiar su propio nombre y bio.
export const updateUser = async (req, res) => {
  try {
    const requester = await User.findByPk(req.userId);
    if (!requester) return res.status(401).json({ message: 'No autorizado' });
    const isAdmin = requester.role === 'admin';
    const isSelf = requester.id === req.params.id;
    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: 'No tienes permiso para esta acción' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const { name, bio, role, plan, isActive } = req.body;
    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;

    if (role !== undefined || plan !== undefined || isActive !== undefined) {
      if (!isAdmin) {
        return res.status(403).json({ message: 'Solo un administrador puede cambiar rol, plan o estado' });
      }
      if (role !== undefined) {
        if (!ROLES.includes(role)) return res.status(400).json({ message: 'Rol no válido' });
        if (isSelf && role !== 'admin') {
          return res.status(400).json({ message: 'No puedes quitarte a ti mismo el rol de administrador' });
        }
        user.role = role;
      }
      if (plan !== undefined) {
        if (!PLANS.includes(plan)) return res.status(400).json({ message: 'Plan no válido' });
        user.plan = plan;
      }
      if (isActive !== undefined) {
        if (isSelf && !isActive) {
          return res.status(400).json({ message: 'No puedes desactivar tu propia cuenta' });
        }
        user.isActive = Boolean(isActive);
      }
    }

    await user.save();
    res.json({ message: 'Usuario actualizado', user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/users/:id  (admin)
export const deleteUser = async (req, res) => {
  try {
    if (req.userId === req.params.id) {
      return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    await user.destroy();
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        message: 'El usuario tiene datos asociados (posiciones, pagos...). Desactívalo en lugar de eliminarlo.',
      });
    }
    res.status(500).json({ message: error.message });
  }
};
