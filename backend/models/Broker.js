import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const userRef = { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' };
const money = (p = 18, s = 4) => ({ type: DataTypes.DECIMAL(p, s), allowNull: true });

// Conexión de un usuario con su bróker (token cifrado, nunca se devuelve)
export const BrokerConnection = sequelize.define(
  'BrokerConnection',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: userRef,
    provider: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'ibkr' },
    tokenEnc: { type: DataTypes.TEXT, allowNull: false },
    tokenLast4: { type: DataTypes.STRING(4), allowNull: true },
    queryId: { type: DataTypes.STRING(40), allowNull: false },
    lastSyncAt: { type: DataTypes.DATE, allowNull: true },
    lastError: { type: DataTypes.TEXT, allowNull: true },
    accounts: { type: DataTypes.JSONB, allowNull: true }, // resumen por cuenta del último reporte
  },
  { indexes: [{ unique: true, fields: ['user_id', 'provider'] }] }
);

export const BrokerPosition = sequelize.define(
  'BrokerPosition',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: userRef,
    accountId: { type: DataTypes.STRING(30), allowNull: true },
    symbol: { type: DataTypes.STRING(60), allowNull: false },
    description: { type: DataTypes.STRING(200), allowNull: true },
    assetCategory: { type: DataTypes.STRING(20), allowNull: true },
    currency: { type: DataTypes.STRING(10), allowNull: true },
    quantity: money(),
    markPrice: money(),
    positionValue: money(),
    costBasisPrice: money(),
    costBasisMoney: money(),
    unrealizedPnl: money(),
    reportDate: { type: DataTypes.DATEONLY, allowNull: true },
  },
  { indexes: [{ fields: ['user_id'] }] }
);

export const BrokerTrade = sequelize.define(
  'BrokerTrade',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: userRef,
    accountId: { type: DataTypes.STRING(30), allowNull: true },
    tradeId: { type: DataTypes.STRING(40), allowNull: false },
    dateTime: { type: DataTypes.DATE, allowNull: true },
    symbol: { type: DataTypes.STRING(60), allowNull: false },
    description: { type: DataTypes.STRING(200), allowNull: true },
    assetCategory: { type: DataTypes.STRING(20), allowNull: true },
    currency: { type: DataTypes.STRING(10), allowNull: true },
    buySell: { type: DataTypes.STRING(10), allowNull: true },
    quantity: money(),
    price: money(),
    proceeds: money(),
    commission: money(),
    realizedPnl: money(),
  },
  { indexes: [{ unique: true, fields: ['user_id', 'trade_id'] }, { fields: ['user_id', 'date_time'] }] }
);
