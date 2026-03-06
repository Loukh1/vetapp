const { Pet, Client, PetMedicalHistory, Appointment, Vet } = require('../models/index');

// POST /api/clients/:clientId/pets — add pet to client
const createPet = async (req, res) => {
  try {
    const { clientId } = req.params;

    // client can only add pets to their own profile
    if (req.user.role === 'client' && req.user.id !== clientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const client = await Client.findByPk(clientId);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const pet = await Pet.create({ ...req.body, client_id: clientId });

    // auto-create empty medical history for the pet
    await PetMedicalHistory.create({ pet_id: pet.id });

    const petWithHistory = await Pet.findByPk(pet.id, {
      include: [{ model: PetMedicalHistory }]
    });

    return res.status(201).json({ message: 'Pet created successfully', pet: petWithHistory });
  } catch (error) {
    console.error('createPet error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/pets/:id — get single pet with medical history
const getPetById = async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id, {
      include: [
        { model: PetMedicalHistory },
        { model: Client, attributes: ['id', 'first_name', 'last_name', 'phone'] }
      ]
    });

    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    // client can only view their own pets
    if (req.user.role === 'client' && pet.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    return res.status(200).json({ pet });
  } catch (error) {
    console.error('getPetById error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/pets/:id — update pet info
const updatePet = async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    if (req.user.role === 'client' && pet.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await pet.update(req.body);
    const updated = await Pet.findByPk(pet.id, {
      include: [{ model: PetMedicalHistory }]
    });
    return res.status(200).json({ message: 'Pet updated successfully', pet: updated });
  } catch (error) {
    console.error('updatePet error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/pets/:id — soft delete
const deactivatePet = async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    if (req.user.role === 'client' && pet.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await pet.update({ is_active: false });
    return res.status(200).json({ message: 'Pet deactivated successfully' });
  } catch (error) {
    console.error('deactivatePet error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/pets/:id/medical-history — update medical history
const updateMedicalHistory = async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    let history = await PetMedicalHistory.findOne({ where: { pet_id: req.params.id } });

    if (!history) {
      history = await PetMedicalHistory.create({ pet_id: req.params.id, ...req.body });
    } else {
      await history.update(req.body);
    }

    return res.status(200).json({ message: 'Medical history updated', history });
  } catch (error) {
    console.error('updateMedicalHistory error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/pets/:id/appointments — get pet appointment history
const getPetAppointments = async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    if (req.user.role === 'client' && pet.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const appointments = await Appointment.findAll({
      where: { pet_id: req.params.id },
      include: [{ model: Vet, attributes: ['id', 'first_name', 'last_name', 'specialty'] }],
      order: [['scheduled_at', 'DESC']]
    });

    return res.status(200).json({ appointments });
  } catch (error) {
    console.error('getPetAppointments error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { createPet, getPetById, updatePet, deactivatePet, updateMedicalHistory, getPetAppointments };