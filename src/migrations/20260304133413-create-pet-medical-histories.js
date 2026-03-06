// src/migrations/xxxx-create-pet-medical-histories.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('pet_medical_histories', {
      id:                  { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      pet_id:              { type: Sequelize.UUID, allowNull: false, unique: true, references: { model: 'pets', key: 'id' }, onDelete: 'CASCADE' },
      blood_type:          { type: Sequelize.STRING },
      allergies:           { type: Sequelize.TEXT },
      chronic_conditions:  { type: Sequelize.TEXT },
      current_medications: { type: Sequelize.TEXT },
      last_vaccine_date:   { type: Sequelize.DATEONLY },
      vaccine_notes:       { type: Sequelize.TEXT },
      notes:               { type: Sequelize.TEXT },
      created_at:          { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:          { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('pet_medical_histories');
  }
};