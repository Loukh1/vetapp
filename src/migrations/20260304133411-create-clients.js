// src/migrations/xxxx-create-clients.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('clients', {
      id:                 { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      first_name:         { type: Sequelize.STRING, allowNull: false },
      last_name:          { type: Sequelize.STRING, allowNull: false },
      email:              { type: Sequelize.STRING, allowNull: false, unique: true },
      password_hash:      { type: Sequelize.STRING, allowNull: false },
      phone:              { type: Sequelize.STRING },
      address:            { type: Sequelize.STRING },
      fcm_token:          { type: Sequelize.STRING },
      preferred_language: { type: Sequelize.ENUM('en','fr','ar'), defaultValue: 'fr' },
      is_active:          { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at:         { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:         { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('clients');
  }
};