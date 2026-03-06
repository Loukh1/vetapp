'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('reminders', 'client_id', {
      type: Sequelize.UUID,
      allowNull: true,   // null when linked to appointment instead
      references: { model: 'clients', key: 'id' },
      onDelete: 'CASCADE'
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('reminders', 'client_id');
  }
};