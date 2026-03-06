const express = require('express');
const router = express.Router();
const { createPet, getPetById, updatePet, deactivatePet, updateMedicalHistory, getPetAppointments } = require('../controllers/pet.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createPetSchema, updatePetSchema, updateMedicalHistorySchema } = require('../validations/pet.validation');

router.use(authenticate);

// Create pet under a client
router.post('/clients/:clientId/pets', authorizeRoles('admin', 'client','vet'), validate(createPetSchema), createPet);

// Pet routes
router.get('/:id',                authorizeRoles('admin', 'vet', 'client'), getPetById);
router.put('/:id',                authorizeRoles('admin', 'vet', 'client'), validate(updatePetSchema), updatePet);
router.delete('/:id',             authorizeRoles('admin', 'client'),        deactivatePet);
router.put('/:id/medical-history',authorizeRoles('admin', 'vet', 'client'),           validate(updateMedicalHistorySchema), updateMedicalHistory);
router.get('/:id/appointments',   authorizeRoles('admin', 'vet', 'client'), getPetAppointments);

module.exports = router;