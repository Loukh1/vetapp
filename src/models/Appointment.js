// src/models/Appointment.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  pet_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  vet_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  prep_protocol_id: {
    type: DataTypes.UUID,
    allowNull: true   // only set if it's a surgery
  },
  appointment_type: {
    type: DataTypes.ENUM('consultation', 'surgery', 'vaccine', 'follow_up', 'grooming'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'),
    defaultValue: 'scheduled'
  },
  scheduled_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  duration_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  is_surgery: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'appointments',
  timestamps: true,
  underscored: true
});

module.exports = Appointment;