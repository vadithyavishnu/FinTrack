const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'owner', 'viewer'), allowNull: false, defaultValue: 'viewer' },
  fullName: { type: DataTypes.STRING(200), allowNull: true },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  address: { type: DataTypes.TEXT, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  monthlyRent: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  currentBill: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  maintenance: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
}, {
  timestamps: true,
  tableName: 'users',
});

module.exports = User;
