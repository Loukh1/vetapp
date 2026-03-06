// src/models/Pet.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pet = sequelize.define('Pet', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  client_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  species: {
    type: DataTypes.ENUM('dog', 'cat', 'bird', 'rabbit', 'reptile', 'other'),
    allowNull: false
  },
  breed: {
    type: DataTypes.STRING,
    allowNull: true
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'unknown'),
    defaultValue: 'unknown'
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  weight_kg: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  profile_photo_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'pets',
  timestamps: true,
  underscored: true
});

module.exports = Pet;