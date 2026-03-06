const express = require('express');
const router = express.Router();
const { getAllVets, getVetById, updateVet, deactivateVet, getVetAppointments } = require('../controllers/vet.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { updateVetSchema } = require('../validations/vet.validation');

// All vet routes require authentication
router.use(authenticate);

// Admin only
router.get('/',    authorizeRoles('admin'),       getAllVets);
router.put('/:id', authorizeRoles('admin', 'vet'), validate(updateVetSchema), updateVet);
router.delete('/:id', authorizeRoles('admin'),    deactivateVet);

// Admin or Vet
router.get('/:id',              authorizeRoles('admin', 'vet'), getVetById);
router.get('/:id/appointments', authorizeRoles('admin', 'vet'), getVetAppointments);

module.exports = router;