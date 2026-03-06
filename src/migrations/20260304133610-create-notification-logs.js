// src/migrations/xxxx-create-notification-logs.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('notification_logs', {
      id:             { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      reminder_id:    { type: Sequelize.UUID, allowNull: false, references: { model: 'reminders', key: 'id' }, onDelete: 'CASCADE' },
      client_id:      { type: Sequelize.UUID, allowNull: false, references: { model: 'clients', key: 'id' }, onDelete: 'CASCADE' },
      fcm_token:      { type: Sequelize.STRING, allowNull: false },
      fcm_message_id: { type: Sequelize.STRING },
      status:         { type: Sequelize.ENUM('pending','delivered','failed'), defaultValue: 'pending' },
      error_message:  { type: Sequelize.TEXT },
      sent_at:        { type: Sequelize.DATE },
      created_at:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('notification_logs');
  }
};