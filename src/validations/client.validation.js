const Joi = require('joi');

const updateClientSchema = Joi.object({
  first_name:         Joi.string().min(2).max(100),
  last_name:          Joi.string().min(2).max(100),
  phone:              Joi.string().allow(''),
  address:            Joi.string().allow(''),
  preferred_language: Joi.string().valid('en', 'fr', 'ar'),
  fcm_token:          Joi.string().allow(''),
  is_active:          Joi.boolean()
});

module.exports = { updateClientSchema };