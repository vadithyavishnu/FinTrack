'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('payments', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: Sequelize.INTEGER, allowNull: false },
      ownerId: { type: Sequelize.INTEGER, allowNull: true },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      type: { type: Sequelize.ENUM('rent', 'bill', 'maintenance', 'other'), defaultValue: 'rent' },
      status: { type: Sequelize.ENUM('paid', 'pending', 'partial'), defaultValue: 'pending' },
      month: { type: Sequelize.INTEGER, allowNull: false },
      year: { type: Sequelize.INTEGER, allowNull: false },
      paidOn: { type: Sequelize.DATE, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      reference: { type: Sequelize.STRING(100), allowNull: true },
      createdAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP') },
    });

    await queryInterface.addConstraint('payments', {
      fields: ['userId'],
      type: 'foreign key',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('payments', {
      fields: ['ownerId'],
      type: 'foreign key',
      references: { table: 'users', field: 'id' },
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex('payments', ['userId']);
    await queryInterface.addIndex('payments', ['ownerId']);
    await queryInterface.addIndex('payments', ['month', 'year']);
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('payments');
  },
};
