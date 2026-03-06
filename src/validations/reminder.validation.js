const Joi = require('joi');

const createAppointmentReminderSchema = Joi.object({
  title:        Joi.string().min(2).max(200).required(),
  message:      Joi.string().required(),
  scheduled_at: Joi.date().iso().required(),
  reminder_type: Joi.string()
    .valid('appointment_reminder', 'follow_up', 'custom')
    .default('custom')
});

const createStandaloneReminderSchema = Joi.object({
  title:        Joi.string().min(2).max(200).required(),
  message:      Joi.string().required(),
  scheduled_at: Joi.date().iso().required(),
  client_id:    Joi.string().uuid().optional()  // ← add this
});

const updateReminderSchema = Joi.object({
  title:        Joi.string().min(2).max(200),
  message:      Joi.string(),
  scheduled_at: Joi.date().iso(),
  status:       Joi.string().valid('pending', 'cancelled')
});

module.exports = {
  createAppointmentReminderSchema,
  createStandaloneReminderSchema,
  updateReminderSchema
};