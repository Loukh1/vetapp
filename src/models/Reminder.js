// src/models/Reminder.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Reminder = sequelize.define('Reminder', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  appointment_id: {
    type: DataTypes.UUID,
    allowNull: true    // null for standalone reminders
  },
  client_id: {
    type: DataTypes.UUID,
    allowNull: true    // null for appointment reminders
  },
  prep_task_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  reminder_type: {
    type: DataTypes.ENUM('appointment_reminder', 'prep_task', 'follow_up', 'custom', 'standalone'),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  scheduled_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'failed', 'cancelled'),
    defaultValue: 'pending'
  }
}, {
  tableName: 'reminders',
  timestamps: true,
  underscored: true
});

module.exports = Reminder;