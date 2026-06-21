'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('notification_preferences', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: Sequelize.INTEGER, allowNull: false, unique: true },
      emailEnabled: { type: Sequelize.BOOLEAN, defaultValue: false },
      email: { type: Sequelize.STRING(150), allowNull: true },
      smsEnabled: { type: Sequelize.BOOLEAN, defaultValue: false },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      dueReminders: { type: Sequelize.BOOLEAN, defaultValue: true },
      paymentConfirmations: { type: Sequelize.BOOLEAN, defaultValue: true },
      createdAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP') },
    });

    await queryInterface.addConstraint('notification_preferences', {
      fields: ['userId'],
      type: 'foreign key',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('notification_preferences');
  },
};
