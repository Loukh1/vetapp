// src/migrations/xxxx-create-pets.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('pets', {
      id:                { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      client_id:         { type: Sequelize.UUID, allowNull: false, references: { model: 'clients', key: 'id' }, onDelete: 'CASCADE' },
      name:              { type: Sequelize.STRING, allowNull: false },
      species:           { type: Sequelize.ENUM('dog','cat','bird','rabbit','reptile','other'), allowNull: false },
      breed:             { type: Sequelize.STRING },
      gender:            { type: Sequelize.ENUM('male','female','unknown'), defaultValue: 'unknown' },
      date_of_birth:     { type: Sequelize.DATEONLY },
      weight_kg:         { type: Sequelize.FLOAT },
      profile_photo_url: { type: Sequelize.STRING },
      is_active:         { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at:        { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:        { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('pets');
  }
};