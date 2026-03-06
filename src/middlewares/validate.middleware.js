// src/middlewares/validate.middleware.js

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map(d => d.message.replace(/['"]/g, ''));
      return res.status(400).json({ message: 'Validation error', errors });
    }

    // replace req.body with the validated + sanitized value
    req.body = value;
    next();
  };
};

module.exports = { validate };