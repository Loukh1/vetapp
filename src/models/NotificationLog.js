// src/models/NotificationLog.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const NotificationLog = sequelize.define('NotificationLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  reminder_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  client_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  fcm_token: {
    type: DataTypes.STRING,
    allowNull: false  // snapshot of token used at time of sending
  },
  fcm_message_id: {
    type: DataTypes.STRING,
    allowNull: true   // returned by Firebase after successful send
  },
  status: {
    type: DataTypes.ENUM('pending', 'delivered', 'failed'),
    defaultValue: 'pending'
  },
  error_message: {
    type: DataTypes.TEXT,
    allowNull: true   // populated if Firebase returns an error
  },
  sent_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'notification_logs',
  timestamps: true,
  underscored: true
});

module.exports = NotificationLog;