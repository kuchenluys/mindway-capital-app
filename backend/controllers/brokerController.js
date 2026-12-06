import sequelize from '../config/database.js';
import { BrokerConnection, BrokerPosition, BrokerTrade } from '../models/Broker.js';
import { encrypt, decrypt } from '../utils/secretBox.js';
import { fetchFlexStatement, parseFlexStatement, FlexError } from '../services/ibkrFlex.js';
import logger from '../utils/logger.js';

const PROVIDER = 'ibkr';
const COOLDOWN_MS = 30 * 1000;
const syncing = new Set(); // usuarios con una sincronización en curso

const findConnection = (userId) => BrokerConnection.findOne({ where: { userId, provider: PROVIDER } });

const publicView = (c) =>
  c
    ? {
        connected: true,
        tokenMasked: c.tokenLast4 ? `••••${c.tokenLast4}` : '••••',
        queryId: c.queryId,
        lastSyncAt: c.lastSyncAt,
        lastError: c.lastError,
        accounts: c.accounts || [],
      }
    : { connected: false };

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    logger.error(`IBKR: ${error.message}`);
    res.status(500).json({ message: 'Error interno con la conexión de Interactive Brokers' });
  }
};

export const getStatus = wrap(async (req, res) => {
  res.json(publicView(await findConnection(req.userId)));
});

export const saveConnection = wrap(async (req, res) => {
  const token = typeof req.body.token === 'string' ? req.body.token.trim() : '';
  const queryId = typeof req.body.queryId === 'string' ? req.body.queryId.trim() : String(req.body.queryId ?? '').trim();

  if (!/^\d{1,20}$/.test(queryId)) return res.status(400).json({ message: 'El Query ID debe ser un número (lo ves en Flex Queries).' });
  if (token && !/^[A-Za-z0-9]{10,200}$/.test(token)) return res.status(400).json({ message: 'El token no parece válido (solo letras y números).' });

  let conn = await findConnection(req.userId);
  if (!conn && !token) return res.status(400).json({ message: 'Falta el token del Flex Web Service.' });

  const values = { queryId, lastError: null };
  if (token) Object.assign(values, { tokenEnc: encrypt(token), tokenLast4: token.slice(-4) });

  if (conn) await conn.update(values);
  else conn = await BrokerConnection.create({ userId: req.userId, provider: PROVIDER, ...values });
  res.json(publicView(conn));
});

export const deleteConnection = wrap(async (req, res) => {
  await sequelize.transaction(async (transaction) => {
    const where = { userId: req.userId };
    await BrokerTrade.destroy({ where, transaction });
    await BrokerPosition.destroy({ where, transaction });
    await BrokerConnection.destroy({ where: { ...where, provider: PROVIDER }, transaction });
  });
  res.json({ message: 'Conexión con Interactive Brokers eliminada' });
});

// Guarda el resultado del reporte: reemplaza posiciones, agrega operaciones nuevas, actualiza resumen
export const storeStatement = async (userId, parsed, conn) => {
  await sequelize.transaction(async (transaction) => {
    await BrokerPosition.destroy({ where: { userId }, transaction });
    if (parsed.positions.length) {
      await BrokerPosition.bulkCreate(parsed.positions.map((p) => ({ ...p, userId })), { transaction });
    }
    if (parsed.trades.length) {
      await BrokerTrade.bulkCreate(parsed.trades.map((t) => ({ ...t, userId })), { transaction, ignoreDuplicates: true });
    }
    await conn.update({ accounts: parsed.accounts, lastSyncAt: new Date(), lastError: null }, { transaction });
  });
};

export const sync = wrap(async (req, res) => {
  const conn = await findConnection(req.userId);
  if (!conn) return res.status(400).json({ message: 'Primero guarda tu token y Query ID.' });
  if (syncing.has(req.userId)) return res.status(409).json({ message: 'Ya hay una sincronización en curso.' });
  if (conn.lastSyncAt && Date.now() - new Date(conn.lastSyncAt).getTime() < COOLDOWN_MS) {
    return res.status(429).json({ message: 'Espera unos segundos antes de sincronizar otra vez.' });
  }

  syncing.add(req.userId);
  try {
    const xml = await fetchFlexStatement({ token: decrypt(conn.tokenEnc), queryId: conn.queryId });
    const parsed = parseFlexStatement(xml);
    await storeStatement(req.userId, parsed, conn);
    res.json({
      ...publicView(conn),
      imported: { positions: parsed.positions.length, trades: parsed.trades.length },
    });
  } catch (error) {
    if (!(error instanceof FlexError)) throw error;
    await conn.update({ lastError: error.message });
    res.status(502).json({ message: error.message });
  } finally {
    syncing.delete(req.userId);
  }
});

export const getData = wrap(async (req, res) => {
  const where = { userId: req.userId };
  const [conn, positions, trades] = await Promise.all([
    findConnection(req.userId),
    BrokerPosition.findAll({ where, order: [['positionValue', 'DESC']] }),
    BrokerTrade.findAll({ where, order: [['dateTime', 'DESC']], limit: 500 }),
  ]);
  res.json({ status: publicView(conn), positions, trades });
});
