// src/models/index.js
const { sequelize } = require('../config/database');
const Admin = require('./Admin');
const Vet = require('./Vet');
const Client = require('./Client');
const Pet = require('./Pet');
const PetMedicalHistory = require('./PetMedicalHistory');
const Appointment = require('./Appointment');
const SurgeryPrepProtocol = require('./SurgeryPrepProtocol');
const PrepTask = require('./PrepTask');
const Reminder = require('./Reminder');
const NotificationLog = require('./NotificationLog');

// ── Admin ──────────────────────────────────────────
Admin.hasMany(Vet, { foreignKey: 'admin_id', onDelete: 'RESTRICT' });
Vet.belongsTo(Admin, { foreignKey: 'admin_id' });

Admin.hasMany(SurgeryPrepProtocol, { foreignKey: 'created_by', onDelete: 'RESTRICT' });
SurgeryPrepProtocol.belongsTo(Admin, { foreignKey: 'created_by', as: 'creator' });

// ── Client → Pet ───────────────────────────────────
Client.hasMany(Pet, { foreignKey: 'client_id', onDelete: 'CASCADE' });
Pet.belongsTo(Client, { foreignKey: 'client_id' });

// ── Pet → Medical History ──────────────────────────
Pet.hasOne(PetMedicalHistory, { foreignKey: 'pet_id', onDelete: 'CASCADE' });
PetMedicalHistory.belongsTo(Pet, { foreignKey: 'pet_id' });

// ── Pet + Vet → Appointment ────────────────────────
Pet.hasMany(Appointment, { foreignKey: 'pet_id', onDelete: 'RESTRICT' });
Appointment.belongsTo(Pet, { foreignKey: 'pet_id' });

Vet.hasMany(Appointment, { foreignKey: 'vet_id', onDelete: 'RESTRICT' });
Appointment.belongsTo(Vet, { foreignKey: 'vet_id' });

// ── Protocol → Appointment ─────────────────────────
SurgeryPrepProtocol.hasMany(Appointment, { foreignKey: 'prep_protocol_id', onDelete: 'SET NULL' });
Appointment.belongsTo(SurgeryPrepProtocol, { foreignKey: 'prep_protocol_id', as: 'protocol' });

// ── Protocol → PrepTask ────────────────────────────
SurgeryPrepProtocol.hasMany(PrepTask, { foreignKey: 'protocol_id', onDelete: 'CASCADE' });
PrepTask.belongsTo(SurgeryPrepProtocol, { foreignKey: 'protocol_id' });

// ── Appointment → Reminder ─────────────────────────
Appointment.hasMany(Reminder, { foreignKey: 'appointment_id', onDelete: 'CASCADE' });
Reminder.belongsTo(Appointment, { foreignKey: 'appointment_id' });

// ── PrepTask → Reminder ────────────────────────────
PrepTask.hasMany(Reminder, { foreignKey: 'prep_task_id', onDelete: 'SET NULL' });
Reminder.belongsTo(PrepTask, { foreignKey: 'prep_task_id' });

// ── Reminder → NotificationLog ─────────────────────
Reminder.hasMany(NotificationLog, { foreignKey: 'reminder_id', onDelete: 'CASCADE' });
NotificationLog.belongsTo(Reminder, { foreignKey: 'reminder_id' });

// ── Client → NotificationLog ───────────────────────
Client.hasMany(NotificationLog, { foreignKey: 'client_id', onDelete: 'CASCADE' });
NotificationLog.belongsTo(Client, { foreignKey: 'client_id' });

// Client → standalone Reminders
Client.hasMany(Reminder, { foreignKey: 'client_id', onDelete: 'CASCADE' });
Reminder.belongsTo(Client, { foreignKey: 'client_id' });

module.exports = {
  sequelize,
  Admin, Vet, Client, Pet, PetMedicalHistory,
  Appointment, SurgeryPrepProtocol, PrepTask,
  Reminder, NotificationLog
};