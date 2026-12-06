import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// Hábito diario con racha
const Habit = sequelize.define('Habit', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
  title: { type: DataTypes.STRING(100), allowNull: false },
  icon: { type: DataTypes.STRING(10), allowNull: false, defaultValue: '✅' },
  duration: { type: DataTypes.STRING(50), allowNull: true },
  lastDoneOn: { type: DataTypes.DATEONLY, allowNull: true },
  streak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
});

export default Habit;
