const {
  Appointment, Pet, Vet, Client,
  SurgeryPrepProtocol, PrepTask, Reminder
} = require('../models/index');

// ── helper: auto-generate reminders when appointment is created ──
const generateReminders = async (appointment) => {
  const reminders = [];
  const scheduledAt = new Date(appointment.scheduled_at);

  // always create these two general reminders
  // 24h before
  const reminder24h = new Date(scheduledAt);
  reminder24h.setHours(reminder24h.getHours() - 24);
  reminders.push({
    appointment_id: appointment.id,
    reminder_type:  'appointment_reminder',
    title:          'Appointment Tomorrow',
    message:        `You have an appointment tomorrow at ${scheduledAt.toLocaleTimeString()}. Please make sure to arrive on time.`,
    scheduled_at:   reminder24h,
    status:         'pending'
  });

  // 2h before
  const reminder2h = new Date(scheduledAt);
  reminder2h.setHours(reminder2h.getHours() - 2);
  reminders.push({
    appointment_id: appointment.id,
    reminder_type:  'appointment_reminder',
    title:          'Appointment in 2 Hours',
    message:        `Your appointment is in 2 hours. Please head to the clinic soon.`,
    scheduled_at:   reminder2h,
    status:         'pending'
  });

  // if surgery + protocol assigned, generate a reminder per prep task
  if (appointment.is_surgery && appointment.prep_protocol_id) {
    const tasks = await PrepTask.findAll({
      where: { protocol_id: appointment.prep_protocol_id },
      order: [['hours_before', 'DESC']]
    });

    for (const task of tasks) {
      const taskTime = new Date(scheduledAt);
      taskTime.setHours(taskTime.getHours() - task.hours_before);
      reminders.push({
        appointment_id: appointment.id,
        prep_task_id:   task.id,
        reminder_type:  'prep_task',
        title:          task.title,
        message:        task.description || task.title,
        scheduled_at:   taskTime,
        status:         'pending'
      });
    }
  }

  await Reminder.bulkCreate(reminders);
};

// POST /api/appointments — vet or admin creates appointment
const createAppointment = async (req, res) => {
  try {
    const { pet_id, vet_id, prep_protocol_id } = req.body;

    // verify pet exists
    const pet = await Pet.findByPk(pet_id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    // verify vet exists and is active
    const vet = await Vet.findByPk(vet_id);
    if (!vet || !vet.is_active) {
      return res.status(404).json({ message: 'Vet not found or inactive' });
    }

    // verify protocol exists if provided
    if (prep_protocol_id) {
      const protocol = await SurgeryPrepProtocol.findByPk(prep_protocol_id);
      if (!protocol) return res.status(404).json({ message: 'Protocol not found' });
    }

    const appointment = await Appointment.create(req.body);

    // auto-generate reminders right after creation
    await generateReminders(appointment);

    const full = await Appointment.findByPk(appointment.id, {
      include: [
        { model: Pet, include: [{ model: Client, attributes: ['id','first_name','last_name','phone'] }] },
        { model: Vet, attributes: ['id','first_name','last_name','specialty'] },
        { model: Reminder }
      ]
    });

    return res.status(201).json({ message: 'Appointment created successfully', appointment: full });
  } catch (error) {
    console.error('createAppointment error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/appointments — filtered by role
const getAllAppointments = async (req, res) => {
  try {
    let whereClause = {};

    // vet only sees their own appointments
    if (req.user.role === 'vet') {
      whereClause.vet_id = req.user.id;
    }

    const appointments = await Appointment.findAll({
      where: whereClause,
      include: [
        { model: Pet, include: [{ model: Client, attributes: ['id','first_name','last_name','phone'] }] },
        { model: Vet, attributes: ['id','first_name','last_name','specialty'] },
        { model: SurgeryPrepProtocol, as: 'protocol', required: false }
      ],
      order: [['scheduled_at', 'ASC']]
    });

    return res.status(200).json({ appointments });
  } catch (error) {
    console.error('getAllAppointments error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/appointments/:id — get single appointment
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [
        { model: Pet, include: [{ model: Client, attributes: ['id','first_name','last_name','phone'] }] },
        { model: Vet, attributes: ['id','first_name','last_name','specialty'] },
        { model: SurgeryPrepProtocol, as: 'protocol', required: false },
        { model: Reminder, order: [['scheduled_at', 'ASC']] }
      ]
    });

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // client can only view their own pet's appointments
    if (req.user.role === 'client' && appointment.Pet.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    return res.status(200).json({ appointment });
  } catch (error) {
    console.error('getAppointmentById error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/appointments/my — client sees their own appointments
const getMyAppointments = async (req, res) => {
  try {
    // find all pets belonging to this client
    const pets = await Pet.findAll({ where: { client_id: req.user.id } });
    const petIds = pets.map(p => p.id);

    const appointments = await Appointment.findAll({
      where: { pet_id: petIds },
      include: [
        { model: Pet },
        { model: Vet, attributes: ['id','first_name','last_name','specialty'] },
        { model: Reminder, order: [['scheduled_at', 'ASC']] }
      ],
      order: [['scheduled_at', 'ASC']]
    });

    return res.status(200).json({ appointments });
  } catch (error) {
    console.error('getMyAppointments error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/appointments/:id — update appointment details
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // prevent updating completed or cancelled appointments
    if (['completed','cancelled'].includes(appointment.status)) {
      return res.status(400).json({ message: `Cannot update a ${appointment.status} appointment` });
    }

    await appointment.update(req.body);

    const updated = await Appointment.findByPk(appointment.id, {
      include: [
        { model: Pet },
        { model: Vet, attributes: ['id','first_name','last_name','specialty'] },
        { model: Reminder }
      ]
    });

    return res.status(200).json({ message: 'Appointment updated', appointment: updated });
  } catch (error) {
    console.error('updateAppointment error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PATCH /api/appointments/:id/status — update status only
const updateAppointmentStatus = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const { status } = req.body;

    // if cancelled, also cancel all pending reminders
    if (status === 'cancelled') {
      await Reminder.update(
        { status: 'cancelled' },
        { where: { appointment_id: appointment.id, status: 'pending' } }
      );
    }

    await appointment.update({ status });
    return res.status(200).json({ message: `Appointment marked as ${status}`, appointment });
  } catch (error) {
    console.error('updateAppointmentStatus error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/appointments/:id — cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed appointment' });
    }

    // cancel all pending reminders too
    await Reminder.update(
      { status: 'cancelled' },
      { where: { appointment_id: appointment.id, status: 'pending' } }
    );

    await appointment.update({ status: 'cancelled' });
    return res.status(200).json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    console.error('cancelAppointment error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createAppointment, getAllAppointments, getAppointmentById,
  getMyAppointments, updateAppointment, updateAppointmentStatus,
  cancelAppointment
};