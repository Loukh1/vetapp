const Joi = require('joi');

const createAppointmentSchema = Joi.object({
  pet_id:           Joi.string().uuid().required(),
  vet_id:           Joi.string().uuid().required(),
  appointment_type: Joi.string().valid('consultation','surgery','vaccine','follow_up','grooming').required(),
  scheduled_at:     Joi.date().iso().greater('now').required(),
  duration_minutes: Joi.number().integer().min(10).max(480).default(30),
  is_surgery:       Joi.boolean().default(false),
  prep_protocol_id: Joi.string().uuid().allow(null, ''),
  notes:            Joi.string().allow(''),
  location:         Joi.string().allow('')
});

const updateAppointmentSchema = Joi.object({
  appointment_type: Joi.string().valid('consultation','surgery','vaccine','follow_up','grooming'),
  scheduled_at:     Joi.date().iso(),
  duration_minutes: Joi.number().integer().min(10).max(480),
  is_surgery:       Joi.boolean(),
  prep_protocol_id: Joi.string().uuid().allow(null, ''),
  notes:            Joi.string().allow(''),
  location:         Joi.string().allow('')
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('scheduled','confirmed','completed','cancelled','no_show').required()
});

module.exports = { createAppointmentSchema, updateAppointmentSchema, updateStatusSchema };