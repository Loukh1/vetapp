// src/validations/auth.validation.js
const Joi = require('joi');

const registerAdminSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

const registerVetSchema = Joi.object({
  first_name: Joi.string().min(2).max(100).required(),
  last_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().optional().allow(''),
  specialty: Joi.string().optional().allow('')
});

const registerClientSchema = Joi.object({
  first_name: Joi.string().min(2).max(100).required(),
  last_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().optional().allow(''),
  address: Joi.string().optional().allow(''),
  preferred_language: Joi.string().valid('en', 'fr', 'ar').default('fr')
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  role: Joi.string().valid('admin', 'vet', 'client').required()
});

module.exports = {
  registerAdminSchema,
  registerVetSchema,
  registerClientSchema,
  loginSchema
};