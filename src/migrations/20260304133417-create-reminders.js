// src/migrations/xxxx-create-reminders.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('reminders', {
      id:             { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      appointment_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'appointments', key: 'id' }, onDelete: 'CASCADE' },
      prep_task_id:   { type: Sequelize.UUID, references: { model: 'prep_tasks', key: 'id' }, onDelete: 'SET NULL' },
      reminder_type:  { type: Sequelize.ENUM('appointment_reminder','prep_task','follow_up','custom'), allowNull: false },
      title:          { type: Sequelize.STRING, allowNull: false },
      message:        { type: Sequelize.TEXT, allowNull: false },
      scheduled_at:   { type: Sequelize.DATE, allowNull: false },
      status:         { type: Sequelize.ENUM('pending','sent','failed','cancelled'), defaultValue: 'pending' },
      created_at:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('reminders');
  }
};