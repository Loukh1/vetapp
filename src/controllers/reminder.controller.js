const { Reminder, Appointment, Client, Pet } = require('../models/index');

// ── helper: verify client owns the appointment ────────────────────
const clientOwnsAppointment = async (clientId, appointmentId) => {
  const appointment = await Appointment.findByPk(appointmentId, {
    include: [{ model: Pet }]
  });
  if (!appointment) return false;
  return appointment.Pet.client_id === clientId;
};

// ─────────────────────────────────────────────────────────────────
// APPOINTMENT REMINDERS
// ─────────────────────────────────────────────────────────────────

// POST /api/appointments/:appointmentId/reminders
// Add a custom reminder to an existing appointment
const addReminderToAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // cancelled appointments can't get new reminders
    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot add reminder to a cancelled appointment' });
    }

    // client can only add reminders to their own appointments
    if (req.user.role === 'client') {
      const owns = await clientOwnsAppointment(req.user.id, appointmentId);
      if (!owns) return res.status(403).json({ message: 'Access denied' });
    }

    const reminder = await Reminder.create({
      ...req.body,
      appointment_id: appointmentId,
      status: 'pending'
    });

    return res.status(201).json({ message: 'Reminder added to appointment', reminder });
  } catch (error) {
    console.error('addReminderToAppointment error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/appointments/:appointmentId/reminders
// Get all reminders for an appointment
const getAppointmentReminders = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (req.user.role === 'client') {
      const owns = await clientOwnsAppointment(req.user.id, appointmentId);
      if (!owns) return res.status(403).json({ message: 'Access denied' });
    }

    const reminders = await Reminder.findAll({
      where: { appointment_id: appointmentId },
      order: [['scheduled_at', 'ASC']]
    });

    return res.status(200).json({ reminders });
  } catch (error) {
    console.error('getAppointmentReminders error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ─────────────────────────────────────────────────────────────────
// STANDALONE REMINDERS (not linked to any appointment)
// ─────────────────────────────────────────────────────────────────

// POST /api/reminders
// Create a standalone reminder for a client
const createStandaloneReminder = async (req, res) => {
  try {
    // vets and admins must pass a client_id in body
    // clients always use their own id
    let clientId;

    if (req.user.role === 'client') {
      clientId = req.user.id;
    } else {
      clientId = req.body.client_id;
      if (!clientId) {
        return res.status(400).json({ message: 'client_id is required' });
      }
    }

    const client = await Client.findByPk(clientId);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const reminder = await Reminder.create({
      title:         req.body.title,
      message:       req.body.message,
      scheduled_at:  req.body.scheduled_at,
      client_id:     clientId,
      reminder_type: 'standalone',
      status:        'pending'
    });

    return res.status(201).json({ message: 'Reminder created', reminder });
  } catch (error) {
    console.error('createStandaloneReminder error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/reminders
// Get all standalone reminders for the logged-in client
// Admin/vet can pass ?client_id= to filter
const getStandaloneReminders = async (req, res) => {
  try {
    let clientId;

    if (req.user.role === 'client') {
      clientId = req.user.id;
    } else {
      clientId = req.query.client_id;
      if (!clientId) {
        return res.status(400).json({ message: 'client_id query param is required' });
      }
    }

    const reminders = await Reminder.findAll({
      where: {
        client_id:      clientId,
        appointment_id: null    // standalone only
      },
      order: [['scheduled_at', 'ASC']]
    });

    return res.status(200).json({ reminders });
  } catch (error) {
    console.error('getStandaloneReminders error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ─────────────────────────────────────────────────────────────────
// SHARED — works for both types
// ─────────────────────────────────────────────────────────────────

// PUT /api/reminders/:id
const updateReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findByPk(req.params.id, {
      include: [{ model: Appointment, include: [{ model: Pet }] }]
    });

    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

    // only pending reminders can be updated
    if (reminder.status !== 'pending') {
      return res.status(400).json({ message: `Cannot update a ${reminder.status} reminder` });
    }

    // access check for client
    if (req.user.role === 'client') {
      const isStandaloneOwner = reminder.client_id === req.user.id;
      const isAppointmentOwner = reminder.Appointment?.Pet?.client_id === req.user.id;
      if (!isStandaloneOwner && !isAppointmentOwner) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    await reminder.update(req.body);
    return res.status(200).json({ message: 'Reminder updated', reminder });
  } catch (error) {
    console.error('updateReminder error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/reminders/:id — cancel a reminder
const cancelReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findByPk(req.params.id, {
      include: [{ model: Appointment, include: [{ model: Pet }] }]
    });

    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

    if (reminder.status === 'sent') {
      return res.status(400).json({ message: 'Cannot cancel an already sent reminder' });
    }

    // access check for client
    if (req.user.role === 'client') {
      const isStandaloneOwner = reminder.client_id === req.user.id;
      const isAppointmentOwner = reminder.Appointment?.Pet?.client_id === req.user.id;
      if (!isStandaloneOwner && !isAppointmentOwner) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    await reminder.update({ status: 'cancelled' });
    return res.status(200).json({ message: 'Reminder cancelled' });
  } catch (error) {
    console.error('cancelReminder error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  addReminderToAppointment,
  getAppointmentReminders,
  createStandaloneReminder,
  getStandaloneReminders,
  updateReminder,
  cancelReminder
};