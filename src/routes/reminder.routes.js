const express = require('express');
const router = express.Router();
const {
  addReminderToAppointment,
  getAppointmentReminders,
  createStandaloneReminder,
  getStandaloneReminders,
  updateReminder,
  cancelReminder
} = require('../controllers/reminder.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  createAppointmentReminderSchema,
  createStandaloneReminderSchema,
  updateReminderSchema
} = require('../validations/reminder.validation');

router.use(authenticate);

// Appointment reminders
router.post('/appointments/:appointmentId/reminders',
  authorizeRoles('admin', 'vet', 'client'),
  validate(createAppointmentReminderSchema),
  addReminderToAppointment
);

router.get('/appointments/:appointmentId/reminders',
  authorizeRoles('admin', 'vet', 'client'),
  getAppointmentReminders
);

// Standalone reminders
router.post('/',
  authorizeRoles('admin', 'vet', 'client'),
  validate(createStandaloneReminderSchema),
  createStandaloneReminder
);

router.get('/',
  authorizeRoles('admin', 'vet', 'client'),
  getStandaloneReminders
);

// Shared
router.put('/:id',
  authorizeRoles('admin', 'vet', 'client'),
  validate(updateReminderSchema),
  updateReminder
);

router.delete('/:id',
  authorizeRoles('admin', 'vet', 'client'),
  cancelReminder
);

module.exports = router;