import express from 'express';
import { protect } from '../middleware/auth.js';
import { makeCrud } from '../controllers/crudFactory.js';
import Goal from '../models/Goal.js';
import Habit from '../models/Habit.js';
import HealthMetric from '../models/HealthMetric.js';

const router = express.Router();
router.use(protect);

const crudRoutes = (path, crud) => {
  router.get(path, crud.list);
  router.post(path, crud.create);
  router.put(`${path}/:id`, crud.update);
  router.delete(`${path}/:id`, crud.remove);
};

// Objetivos
const goals = makeCrud(Goal, {
  fields: ['title', 'category', 'target', 'progress', 'dueDate', 'completed'],
  label: 'Objetivo',
});
crudRoutes('/goals', goals);

// Hábitos (+ marcar como hecho hoy, con racha)
const habits = makeCrud(Habit, { fields: ['title', 'icon', 'duration'], order: [['createdAt', 'ASC']], label: 'Hábito' });
router.post(
  '/habits/:id/done',
  habits.handle(async (req, res) => {
    const habit = await habits.findOwn(req);
    if (!habit) return res.status(404).json({ message: 'Hábito no encontrado' });
    const today = req.body.today || new Date().toISOString().slice(0, 10);
    if (habit.lastDoneOn === today) return res.json(habit); // ya marcado hoy
    const yesterday = new Date(new Date(`${today}T00:00:00Z`).getTime() - 86400000).toISOString().slice(0, 10);
    habit.streak = habit.lastDoneOn === yesterday ? habit.streak + 1 : 1;
    habit.lastDoneOn = today;
    await habit.save();
    res.json(habit);
  })
);
crudRoutes('/habits', habits);

// Métricas de biohacking
const metrics = makeCrud(HealthMetric, {
  fields: ['date', 'weight', 'sleep', 'energy', 'mood', 'notes'],
  order: [['date', 'DESC'], ['createdAt', 'DESC']],
  label: 'Registro',
});
crudRoutes('/health-metrics', metrics);

export default router;
