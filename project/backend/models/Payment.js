const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  ownerId: { type: DataTypes.INTEGER, allowNull: true },
  amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  type: { type: DataTypes.ENUM('rent', 'bill', 'maintenance', 'other'), defaultValue: 'rent' },
  status: { type: DataTypes.ENUM('paid', 'pending', 'partial'), defaultValue: 'pending' },
  month: { type: DataTypes.INTEGER, allowNull: false },
  year: { type: DataTypes.INTEGER, allowNull: false },
  paidOn: { type: DataTypes.DATE, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true },
  reference: { type: DataTypes.STRING(100), allowNull: true },
}, {
  timestamps: true,
  tableName: 'payments',
  indexes: [{ fields: ['userId'] }, { fields: ['ownerId'] }, { fields: ['month', 'year'] }],
});

module.exports = Payment;
