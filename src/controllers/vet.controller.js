const { Vet, Appointment, Pet, Client } = require('../models/index');

// GET /api/vets — admin gets all vets
const getAllVets = async (req, res) => {
  try {
    const vets = await Vet.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });
    return res.status(200).json({ vets });
  } catch (error) {
    console.error('getAllVets error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/vets/:id — get single vet
const getVetById = async (req, res) => {
  try {
    const vet = await Vet.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] }
    });
    if (!vet) return res.status(404).json({ message: 'Vet not found' });
    return res.status(200).json({ vet });
  } catch (error) {
    console.error('getVetById error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/vets/:id — admin updates vet
const updateVet = async (req, res) => {
  try {
    const vet = await Vet.findByPk(req.params.id);
    if (!vet) return res.status(404).json({ message: 'Vet not found' });
    // if email is being changed, check it's not already taken
    if (req.body.email && req.body.email !== vet.email) {
      const existing = await Vet.findOne({ where: { email: req.body.email } });
      if (existing) {
        return res.status(409).json({ message: 'Email already in use' });
      }
    }
    await vet.update(req.body);

    const updated = await Vet.findByPk(vet.id, {
      attributes: { exclude: ['password_hash'] }
    });
    return res.status(200).json({ message: 'Vet updated successfully', vet: updated });
  } catch (error) {
    console.error('updateVet error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/vets/:id — soft delete (deactivate)
const deactivateVet = async (req, res) => {
  try {
    const vet = await Vet.findByPk(req.params.id);
    if (!vet) return res.status(404).json({ message: 'Vet not found' });

    await vet.update({ is_active: false });
    return res.status(200).json({ message: 'Vet deactivated successfully' });
  } catch (error) {
    console.error('deactivateVet error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/vets/:id/appointments — get vet's appointments
const getVetAppointments = async (req, res) => {
  try {
    const vet = await Vet.findByPk(req.params.id);
    if (!vet) return res.status(404).json({ message: 'Vet not found' });

    const appointments = await Appointment.findAll({
      where: { vet_id: req.params.id },
      include: [
        {
          model: Pet,
          include: [{ model: Client, attributes: ['id', 'first_name', 'last_name', 'phone'] }]
        }
      ],
      order: [['scheduled_at', 'ASC']]
    });

    return res.status(200).json({ appointments });
  } catch (error) {
    console.error('getVetAppointments error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getAllVets, getVetById, updateVet, deactivateVet, getVetAppointments };