const express = require('express');
const router = express.Router();
const {
  createAppointment, getAllAppointments, getAppointmentById,
  getMyAppointments, updateAppointment, updateAppointmentStatus,
  cancelAppointment
} = require('../controllers/appointment.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createAppointmentSchema, updateAppointmentSchema, updateStatusSchema } = require('../validations/appointment.validation');

router.use(authenticate);

router.post('/',    authorizeRoles('admin','vet'), validate(createAppointmentSchema), createAppointment);
router.get('/',     authorizeRoles('admin','vet'),                                    getAllAppointments);
router.get('/my',   authorizeRoles('client'),                                         getMyAppointments);
router.get('/:id',  authorizeRoles('admin','vet','client'),                           getAppointmentById);
router.put('/:id',  authorizeRoles('admin','vet'), validate(updateAppointmentSchema), updateAppointment);
router.patch('/:id/status', authorizeRoles('admin','vet'), validate(updateStatusSchema), updateAppointmentStatus);
router.delete('/:id', authorizeRoles('admin','vet'),                                  cancelAppointment);

module.exports = router;