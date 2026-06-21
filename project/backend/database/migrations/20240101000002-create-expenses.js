'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('expenses', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      ownerId: { type: Sequelize.INTEGER, allowNull: false },
      title: { type: Sequelize.STRING(200), allowNull: false },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      category: { type: Sequelize.ENUM('maintenance', 'utilities', 'repairs', 'salary', 'purchase', 'other'), defaultValue: 'other' },
      date: { type: Sequelize.DATEONLY, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP') },
    });

    await queryInterface.addConstraint('expenses', {
      fields: ['ownerId'],
      type: 'foreign key',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
    });

    await queryInterface.addIndex('expenses', ['ownerId']);
    await queryInterface.addIndex('expenses', ['date']);
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('expenses');
  },
};
