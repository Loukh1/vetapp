// src/migrations/xxxx-create-prep-tasks.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('prep_tasks', {
      id:           { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      protocol_id:  { type: Sequelize.UUID, allowNull: false, references: { model: 'surgery_prep_protocols', key: 'id' }, onDelete: 'CASCADE' },
      title:        { type: Sequelize.STRING, allowNull: false },
      description:  { type: Sequelize.TEXT },
      hours_before: { type: Sequelize.INTEGER, allowNull: false },
      order_index:  { type: Sequelize.INTEGER, defaultValue: 0 },
      category:     { type: Sequelize.ENUM('feeding','medication','grooming','transport','general'), defaultValue: 'general' },
      is_mandatory: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at:   { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:   { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('prep_tasks');
  }
};