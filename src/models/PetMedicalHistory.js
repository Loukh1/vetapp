// src/models/PetMedicalHistory.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PetMedicalHistory = sequelize.define('PetMedicalHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  pet_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true    // one-to-one: each pet has only one medical history
  },
  blood_type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  allergies: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  chronic_conditions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  current_medications: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  last_vaccine_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  vaccine_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'pet_medical_histories',
  timestamps: true,
  underscored: true
});

module.exports = PetMedicalHistory;