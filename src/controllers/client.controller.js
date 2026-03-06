const { Client, Pet, Appointment } = require('../models/index');

// GET /api/clients — admin gets all clients
const getAllClients = async (req, res) => {
  try {
    const clients = await Client.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });
    return res.status(200).json({ clients });
  } catch (error) {
    console.error('getAllClients error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/clients/:id — get single client
const getClientById = async (req, res) => {
  try {
    // clients can only view their own profile
    if (req.user.role === 'client' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const client = await Client.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ model: Pet, where: { is_active: true }, required: false }]
    });

    if (!client) return res.status(404).json({ message: 'Client not found' });
    return res.status(200).json({ client });
  } catch (error) {
    console.error('getClientById error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/clients/:id — client updates own profile or admin updates any
const updateClient = async (req, res) => {
  try {
    if (req.user.role === 'client' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // only admin can change is_active
    if (req.user.role === 'client') {
      delete req.body.is_active;
    }

    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    await client.update(req.body);

    const updated = await Client.findByPk(client.id, {
      attributes: { exclude: ['password_hash'] }
    });
    return res.status(200).json({ message: 'Client updated successfully', client: updated });
  } catch (error) {
    console.error('updateClient error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/clients/:id — soft delete (admin only)
const deactivateClient = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    await client.update({ is_active: false });
    return res.status(200).json({ message: 'Client deactivated successfully' });
  } catch (error) {
    console.error('deactivateClient error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/clients/:id/pets — get all pets of a client
const getClientPets = async (req, res) => {
  try {
    if (req.user.role === 'client' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const pets = await Pet.findAll({
      where: { client_id: req.params.id, is_active: true },
      order: [['created_at', 'DESC']]
    });

    return res.status(200).json({ pets });
  } catch (error) {
    console.error('getClientPets error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PATCH /api/clients/:id/fcm-token — update FCM token when app launches
const updateFcmToken = async (req, res) => {
  try {
    const { fcm_token } = req.body;
    if (!fcm_token) return res.status(400).json({ message: 'fcm_token is required' });

    // clients can only update their own token
    if (req.user.role === 'client' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    await client.update({ fcm_token });
    return res.status(200).json({ message: 'FCM token updated successfully' });
  } catch (error) {
    console.error('updateFcmToken error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getAllClients, getClientById, updateClient, deactivateClient, getClientPets, updateFcmToken };