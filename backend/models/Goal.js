import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// Objetivo de desarrollo personal
const Goal = sequelize.define('Goal', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
  title: { type: DataTypes.STRING(150), allowNull: false },
  category: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'General' },
  target: { type: DataTypes.STRING(150), allowNull: true },
  progress: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0, max: 100 } },
  dueDate: { type: DataTypes.DATEONLY, allowNull: true },
  completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
});

export default Goal;
