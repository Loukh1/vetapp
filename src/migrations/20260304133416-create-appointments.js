// src/migrations/xxxx-create-appointments.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('appointments', {
      id:               { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      pet_id:           { type: Sequelize.UUID, allowNull: false, references: { model: 'pets', key: 'id' }, onDelete: 'RESTRICT' },
      vet_id:           { type: Sequelize.UUID, allowNull: false, references: { model: 'vets', key: 'id' }, onDelete: 'RESTRICT' },
      prep_protocol_id: { type: Sequelize.UUID, references: { model: 'surgery_prep_protocols', key: 'id' }, onDelete: 'SET NULL' },
      appointment_type: { type: Sequelize.ENUM('consultation','surgery','vaccine','follow_up','grooming'), allowNull: false },
      status:           { type: Sequelize.ENUM('scheduled','confirmed','completed','cancelled','no_show'), defaultValue: 'scheduled' },
      scheduled_at:     { type: Sequelize.DATE, allowNull: false },
      duration_minutes: { type: Sequelize.INTEGER, defaultValue: 30 },
      is_surgery:       { type: Sequelize.BOOLEAN, defaultValue: false },
      notes:            { type: Sequelize.TEXT },
      location:         { type: Sequelize.STRING },
      created_at:       { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:       { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('appointments');
  }
};