// src/models/PrepTask.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PrepTask = sequelize.define('PrepTask', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  protocol_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  hours_before: {
    type: DataTypes.INTEGER,
    allowNull: false  // e.g. 12 = send this reminder 12h before surgery
  },
  order_index: {
    type: DataTypes.INTEGER,
    defaultValue: 0  // controls display order in the checklist
  },
  category: {
    type: DataTypes.ENUM('feeding', 'medication', 'grooming', 'transport', 'general'),
    defaultValue: 'general'
  },
  is_mandatory: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'prep_tasks',
  timestamps: true,
  underscored: true
});

module.exports = PrepTask;