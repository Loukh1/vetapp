const { SurgeryPrepProtocol, PrepTask, Appointment } = require('../models/index');

// ── PROTOCOLS ────────────────────────────────────────────────────

// POST /api/protocols
const createProtocol = async (req, res) => {
  try {
    const protocol = await SurgeryPrepProtocol.create({
      ...req.body,
      created_by: req.user.id
    });
    return res.status(201).json({ message: 'Protocol created', protocol });
  } catch (error) {
    console.error('createProtocol error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/protocols
const getAllProtocols = async (req, res) => {
  try {
    const protocols = await SurgeryPrepProtocol.findAll({
      include: [{
        model: PrepTask,
        order: [['order_index', 'ASC']]
      }],
      order: [['created_at', 'DESC']]
    });
    return res.status(200).json({ protocols });
  } catch (error) {
    console.error('getAllProtocols error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/protocols/:id
const getProtocolById = async (req, res) => {
  try {
    const protocol = await SurgeryPrepProtocol.findByPk(req.params.id, {
      include: [{
        model: PrepTask,
        order: [['order_index', 'ASC']]
      }]
    });
    if (!protocol) return res.status(404).json({ message: 'Protocol not found' });
    return res.status(200).json({ protocol });
  } catch (error) {
    console.error('getProtocolById error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/protocols/:id
const updateProtocol = async (req, res) => {
  try {
    const protocol = await SurgeryPrepProtocol.findByPk(req.params.id);
    if (!protocol) return res.status(404).json({ message: 'Protocol not found' });
    await protocol.update(req.body);
    return res.status(200).json({ message: 'Protocol updated', protocol });
  } catch (error) {
    console.error('updateProtocol error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/protocols/:id — soft delete
const deactivateProtocol = async (req, res) => {
  try {
    const protocol = await SurgeryPrepProtocol.findByPk(req.params.id);
    if (!protocol) return res.status(404).json({ message: 'Protocol not found' });
    await protocol.update({ is_active: false });
    return res.status(200).json({ message: 'Protocol deactivated' });
  } catch (error) {
    console.error('deactivateProtocol error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ── PREP TASKS ───────────────────────────────────────────────────

// POST /api/protocols/:id/tasks
const createPrepTask = async (req, res) => {
  try {
    const protocol = await SurgeryPrepProtocol.findByPk(req.params.id);
    if (!protocol) return res.status(404).json({ message: 'Protocol not found' });

    const task = await PrepTask.create({
      ...req.body,
      protocol_id: req.params.id
    });
    return res.status(201).json({ message: 'Task created', task });
  } catch (error) {
    console.error('createPrepTask error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/protocols/tasks/:taskId
const updatePrepTask = async (req, res) => {
  try {
    const task = await PrepTask.findByPk(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await task.update(req.body);
    return res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    console.error('updatePrepTask error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/protocols/tasks/:taskId
const deletePrepTask = async (req, res) => {
  try {
    const task = await PrepTask.findByPk(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await task.destroy();
    return res.status(200).json({ message: 'Task deleted' });
  } catch (error) {
    console.error('deletePrepTask error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createProtocol, getAllProtocols, getProtocolById,
  updateProtocol, deactivateProtocol,
  createPrepTask, updatePrepTask, deletePrepTask
};