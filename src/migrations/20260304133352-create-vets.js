// src/migrations/xxxx-create-vets.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('vets', {
      id:                { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      admin_id:          { type: Sequelize.UUID, allowNull: false, references: { model: 'admins', key: 'id' }, onDelete: 'RESTRICT' },
      first_name:        { type: Sequelize.STRING, allowNull: false },
      last_name:         { type: Sequelize.STRING, allowNull: false },
      email:             { type: Sequelize.STRING, allowNull: false, unique: true },
      password_hash:     { type: Sequelize.STRING, allowNull: false },
      phone:             { type: Sequelize.STRING },
      specialty:         { type: Sequelize.STRING },
      profile_photo_url: { type: Sequelize.STRING },
      is_active:         { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at:        { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:        { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('vets');
  }
};