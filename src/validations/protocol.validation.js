const Joi = require('joi');

const createProtocolSchema = Joi.object({
  name:        Joi.string().min(2).max(200).required(),
  description: Joi.string().allow('')
});

const updateProtocolSchema = Joi.object({
  name:        Joi.string().min(2).max(200),
  description: Joi.string().allow(''),
  is_active:   Joi.boolean()
});

const createPrepTaskSchema = Joi.object({
  title:        Joi.string().min(2).max(200).required(),
  description:  Joi.string().allow(''),
  hours_before: Joi.number().integer().min(1).required(),
  order_index:  Joi.number().integer().min(0).default(0),
  category:     Joi.string().valid('feeding','medication','grooming','transport','general').default('general'),
  is_mandatory: Joi.boolean().default(true)
});

const updatePrepTaskSchema = Joi.object({
  title:        Joi.string().min(2).max(200),
  description:  Joi.string().allow(''),
  hours_before: Joi.number().integer().min(1),
  order_index:  Joi.number().integer().min(0),
  category:     Joi.string().valid('feeding','medication','grooming','transport','general'),
  is_mandatory: Joi.boolean()
});

module.exports = { createProtocolSchema, updateProtocolSchema, createPrepTaskSchema, updatePrepTaskSchema };