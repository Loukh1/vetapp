const express = require('express');
const router = express.Router();
const {
  createProtocol, getAllProtocols, getProtocolById,
  updateProtocol, deactivateProtocol,
  createPrepTask, updatePrepTask, deletePrepTask
} = require('../controllers/protocol.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createProtocolSchema, updateProtocolSchema, createPrepTaskSchema, updatePrepTaskSchema } = require('../validations/protocol.validation');

router.use(authenticate);

// Protocol routes
router.post('/',    authorizeRoles('admin'),           validate(createProtocolSchema), createProtocol);
router.get('/',     authorizeRoles('admin','vet'),      getAllProtocols);
router.get('/:id',  authorizeRoles('admin','vet'),      getProtocolById);
router.put('/:id',  authorizeRoles('admin'),            validate(updateProtocolSchema), updateProtocol);
router.delete('/:id', authorizeRoles('admin'),          deactivateProtocol);

// PrepTask routes (nested under protocol)
router.post('/:id/tasks',         authorizeRoles('admin'), validate(createPrepTaskSchema), createPrepTask);
router.put('/tasks/:taskId',       authorizeRoles('admin'), validate(updatePrepTaskSchema), updatePrepTask);
router.delete('/tasks/:taskId',    authorizeRoles('admin'),                                 deletePrepTask);

module.exports = router;