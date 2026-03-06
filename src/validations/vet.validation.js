const Joi = require('joi');

const updateVetSchema = Joi.object({
  first_name:        Joi.string().min(2).max(100),
  last_name:         Joi.string().min(2).max(100),
  phone:             Joi.string().allow(''),
  specialty:         Joi.string().allow(''),
  profile_photo_url: Joi.string().uri().allow(''),
  is_active:         Joi.boolean(),
    email:             Joi.string().email()  // ← add this

});

module.exports = { updateVetSchema };