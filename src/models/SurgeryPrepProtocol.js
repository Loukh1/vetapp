// src/models/SurgeryPrepProtocol.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SurgeryPrepProtocol = sequelize.define('SurgeryPrepProtocol', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'surgery_prep_protocols',
  timestamps: true,
  underscored: true
});

module.exports = SurgeryPrepProtocol;