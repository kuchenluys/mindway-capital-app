import Position from '../models/Position.js';
import { validationResult } from 'express-validator';

// Pips por unidad de precio según el instrumento
const pipMultiplier = (symbol = '') => {
  const s = symbol.toUpperCase();
  if (s.includes('JPY')) return 100;
  if (s.startsWith('XAU')) return 10;
  if (s.startsWith('XAG')) return 100;
  if (/^[A-Z]{6}$/.test(s)) return 10000; // pares de divisas
  return 1; // índices, acciones, cripto: 1 punto = 1 unidad
};

export const createPosition = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { symbol, type, entryPrice, stopLoss, takeProfit, notes } = req.body;

    const position = await Position.create({
      userId: req.userId,
      symbol,
      type,
      entryPrice,
      stopLoss,
      takeProfit,
      notes,
      status: 'open'
    });

    res.status(201).json({
      message: 'Posición creada exitosamente',
      position
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPositions = async (req, res) => {
  try {
    const { status = 'all' } = req.query;

    const where = { userId: req.userId };
    if (status !== 'all') where.status = status;

    const positions = await Position.findAll({
      where,
      order: [['openedAt', 'DESC']]
    });

    res.json(positions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPosition = async (req, res) => {
  try {
    const position = await Position.findOne({
      where: { id: req.params.id, userId: req.userId }
    });

    if (!position) {
      return res.status(404).json({ message: 'Posición no encontrada' });
    }

    res.json(position);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePosition = async (req, res) => {
  try {
    const position = await Position.findOne({
      where: { id: req.params.id, userId: req.userId }
    });

    if (!position) {
      return res.status(404).json({ message: 'Posición no encontrada' });
    }

    const { symbol, type, entryPrice, stopLoss, takeProfit, notes } = req.body;

    if (symbol) position.symbol = symbol;
    if (type) position.type = type;
    if (entryPrice) position.entryPrice = entryPrice;
    if (stopLoss) position.stopLoss = stopLoss;
    if (takeProfit) position.takeProfit = takeProfit;
    if (notes) position.notes = notes;

    await position.save();

    res.json({
      message: 'Posición actualizada',
      position
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const closePosition = async (req, res) => {
  try {
    const { exitPrice } = req.body;

    const position = await Position.findOne({
      where: { id: req.params.id, userId: req.userId }
    });

    if (!position) {
      return res.status(404).json({ message: 'Posición no encontrada' });
    }

    if (position.status === 'closed') {
      return res.status(400).json({ message: 'La posición ya está cerrada' });
    }

    position.exitPrice = exitPrice;
    position.closedAt = new Date();
    position.status = 'closed';

    // Calcular P&L (los DECIMAL de Postgres llegan como texto: convertir a número)
    const entry = Number(position.entryPrice);
    const exit = Number(exitPrice);
    const diff = position.type === 'long' ? exit - entry : entry - exit;
    position.pips = Math.round(diff * pipMultiplier(position.symbol));
    position.profitLoss = Number((diff * 100).toFixed(2)); // Simplificado
    position.profitLossPercent = Number(((diff / entry) * 100).toFixed(2));

    await position.save();

    res.json({
      message: 'Posición cerrada exitosamente',
      position
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePosition = async (req, res) => {
  try {
    const position = await Position.findOne({
      where: { id: req.params.id, userId: req.userId }
    });

    if (!position) {
      return res.status(404).json({ message: 'Posición no encontrada' });
    }

    await position.destroy();

    res.json({ message: 'Posición eliminada' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const all = await Position.findAll({ where: { userId: req.userId } });
    const closed = all.filter((p) => p.status === 'closed');
    const num = (v) => Number(v) || 0;

    const totalTrades = closed.length;
    const wins = closed.filter((p) => num(p.profitLoss) > 0);
    const losses = closed.filter((p) => num(p.profitLoss) < 0);
    const totalPnL = closed.reduce((sum, p) => sum + num(p.profitLoss), 0);
    const totalPips = closed.reduce((sum, p) => sum + num(p.pips), 0);
    const avgWin = wins.length ? wins.reduce((s, p) => s + num(p.profitLoss), 0) / wins.length : 0;
    const avgLoss = losses.length
      ? Math.abs(losses.reduce((s, p) => s + num(p.profitLoss), 0) / losses.length)
      : 0;

    res.json({
      openPositions: all.filter((p) => p.status === 'open').length,
      totalTrades,
      winningTrades: wins.length,
      winRate: totalTrades ? ((wins.length / totalTrades) * 100).toFixed(2) + '%' : '0%',
      totalPnL: totalPnL.toFixed(2),
      totalPips,
      averageWin: avgWin.toFixed(2),
      riskReward: avgLoss > 0 ? `1:${(avgWin / avgLoss).toFixed(2)}` : '—',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
