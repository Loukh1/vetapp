// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();

const {
  registerAdmin,
  registerVet,
  registerClient,
  login,
  getMe
} = require('../controllers/auth.controller');

const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  registerAdminSchema,
  registerVetSchema,
  registerClientSchema,
  loginSchema
} = require('../validations/auth.validation');

// Public routes
router.post('/register/admin',  validate(registerAdminSchema),  registerAdmin);
router.post('/register/client', validate(registerClientSchema), registerClient);
router.post('/login',           validate(loginSchema),          login);

// Admin only — only an admin can create vet accounts
router.post(
  '/register/vet',
  authenticate,
  authorizeRoles('admin'),
  validate(registerVetSchema),
  registerVet
);

// Protected — any logged in user can get their own profile
router.get('/me', authenticate, getMe);

module.exports = router;