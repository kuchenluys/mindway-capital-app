import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// Registro diario de biohacking
const HealthMetric = sequelize.define('HealthMetric', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
  date: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  weight: { type: DataTypes.DECIMAL(5, 1), allowNull: true },
  sleep: { type: DataTypes.DECIMAL(4, 1), allowNull: true },
  energy: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 10 } },
  mood: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 10 } },
  notes: { type: DataTypes.TEXT, allowNull: true },
});

export default HealthMetric;
