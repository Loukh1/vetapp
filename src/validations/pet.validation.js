const Joi = require('joi');

const createPetSchema = Joi.object({
  name:              Joi.string().min(1).max(100).required(),
  species:           Joi.string().valid('dog','cat','bird','rabbit','reptile','other').required(),
  breed:             Joi.string().allow(''),
  gender:            Joi.string().valid('male','female','unknown').default('unknown'),
  date_of_birth:     Joi.date().iso().allow(null),
  weight_kg:         Joi.number().positive().allow(null),
  profile_photo_url: Joi.string().uri().allow('')
});

const updatePetSchema = Joi.object({
  name:              Joi.string().min(1).max(100),
  species:           Joi.string().valid('dog','cat','bird','rabbit','reptile','other'),
  breed:             Joi.string().allow(''),
  gender:            Joi.string().valid('male','female','unknown'),
  date_of_birth:     Joi.date().iso().allow(null),
  weight_kg:         Joi.number().positive().allow(null),
  profile_photo_url: Joi.string().uri().allow(''),
  is_active:         Joi.boolean()
});

const updateMedicalHistorySchema = Joi.object({
  blood_type:          Joi.string().allow(''),
  allergies:           Joi.string().allow(''),
  chronic_conditions:  Joi.string().allow(''),
  current_medications: Joi.string().allow(''),
  last_vaccine_date:   Joi.date().iso().allow(null),
  vaccine_notes:       Joi.string().allow(''),
  notes:               Joi.string().allow('')
});

module.exports = { createPetSchema, updatePetSchema, updateMedicalHistorySchema };