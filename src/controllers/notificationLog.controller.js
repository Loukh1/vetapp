const { NotificationLog, Reminder, Client } = require('../models/index');

// GET /api/notifications/logs — admin sees all logs
const getAllLogs = async (req, res) => {
  try {
    const logs = await NotificationLog.findAll({
      include: [
        { model: Reminder, attributes: ['id', 'title', 'reminder_type', 'scheduled_at'] },
        { model: Client,   attributes: ['id', 'first_name', 'last_name', 'email'] }
      ],
      order: [['sent_at', 'DESC']],
      limit: 100  // last 100 logs
    });
    return res.status(200).json({ logs });
  } catch (error) {
    console.error('getAllLogs error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/notifications/logs/client/:clientId — logs for a specific client
const getClientLogs = async (req, res) => {
  try {
    // client can only view their own logs
    if (req.user.role === 'client' && req.user.id !== req.params.clientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const logs = await NotificationLog.findAll({
      where: { client_id: req.params.clientId },
      include: [
        { model: Reminder, attributes: ['id', 'title', 'reminder_type', 'scheduled_at'] }
      ],
      order: [['sent_at', 'DESC']]
    });

    return res.status(200).json({ logs });
  } catch (error) {
    console.error('getClientLogs error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/notifications/logs/stats — delivery stats for admin dashboard
const getStats = async (req, res) => {
  try {
    const { Op, fn, col, literal } = require('sequelize');
    const { sequelize } = require('../config/database');

    const stats = await NotificationLog.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['status']
    });

    const total = await NotificationLog.count();
    const failed = await NotificationLog.count({ where: { status: 'failed' } });
    const delivered = await NotificationLog.count({ where: { status: 'delivered' } });

    return res.status(200).json({
      total,
      delivered,
      failed,
      delivery_rate: total > 0 ? ((delivered / total) * 100).toFixed(1) + '%' : '0%',
      breakdown: stats
    });
  } catch (error) {
    console.error('getStats error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// POST /api/notifications/test — send a test notification to a client
const sendTestNotification = async (req, res) => {
  try {
    const { client_id } = req.body;
    if (!client_id) return res.status(400).json({ message: 'client_id is required' });

    const { Client } = require('../models/index');
    const client = await Client.findByPk(client_id);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    if (!client.fcm_token) {
      return res.status(400).json({ message: 'Client has no FCM token registered' });
    }

    const { sendPushNotification } = require('../services/notification.service');
    const result = await sendPushNotification({
      fcm_token: client.fcm_token,
      title:     '🐾 VetApp Test',
      message:   'Your notifications are working correctly!'
    });

    if (result.success) {
      return res.status(200).json({ message: 'Test notification sent', message_id: result.message_id });
    } else {
      return res.status(500).json({ message: 'Failed to send', error: result.error });
    }

  } catch (error) {
    console.error('sendTestNotification error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getAllLogs, getClientLogs, getStats, sendTestNotification };