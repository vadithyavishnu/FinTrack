const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const NotificationPreference = sequelize.define('NotificationPreference', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  emailEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  email: { type: DataTypes.STRING(150), allowNull: true },
  smsEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  dueReminders: { type: DataTypes.BOOLEAN, defaultValue: true },
  paymentConfirmations: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  timestamps: true,
  tableName: 'notification_preferences',
});

module.exports = NotificationPreference;
