const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Expense = sequelize.define('Expense', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ownerId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(200), allowNull: false },
  amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  category: { type: DataTypes.ENUM('maintenance', 'utilities', 'repairs', 'salary', 'purchase', 'other'), defaultValue: 'other' },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
}, {
  timestamps: true,
  tableName: 'expenses',
  indexes: [{ fields: ['ownerId'] }, { fields: ['date'] }],
});

module.exports = Expense;
