const express = require('express');
const router = express.Router();
const { getAllClients, getClientById, updateClient, deactivateClient, getClientPets, updateFcmToken } = require('../controllers/client.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { updateClientSchema } = require('../validations/client.validation');

router.use(authenticate);

// Admin only
router.get('/',       authorizeRoles('admin' ,'vet'),                        getAllClients);
router.delete('/:id', authorizeRoles('admin'),                        deactivateClient);

// Admin or Client (controller handles own-resource check)
router.get('/:id',           authorizeRoles('admin', 'client', 'vet'), getClientById);
router.put('/:id',           authorizeRoles('admin', 'client'), validate(updateClientSchema), updateClient);
router.get('/:id/pets',      authorizeRoles('admin', 'client', 'vet'), getClientPets);
router.patch('/:id/fcm-token', authorizeRoles('admin', 'client'),      updateFcmToken);

module.exports = router;