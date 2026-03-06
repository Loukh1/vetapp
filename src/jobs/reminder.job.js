const { Op } = require('sequelize');
const { Reminder, Appointment, Client, Pet, NotificationLog } = require('../models/index');
const { sendPushNotification } = require('../services/notification.service');

// runs every minute — finds due reminders and sends them
const processReminders = async () => {
  try {
    const now = new Date();

    // find all pending reminders that are due
    // scheduled_at <= now means it's time to send
    const dueReminders = await Reminder.findAll({
      where: {
        status:       'pending',
        scheduled_at: { [Op.lte]: now }
      },
      include: [
        {
          model: Appointment,
          required: false,
          include: [
            {
              model: Pet,
              include: [{ model: Client }]
            }
          ]
        },
        {
          model: Client,
          required: false  // for standalone reminders
        }
      ]
    });

    if (dueReminders.length === 0) return;

    console.log(`[ReminderJob] Found ${dueReminders.length} due reminder(s)`);

    for (const reminder of dueReminders) {
      // resolve which client this reminder belongs to
      // appointment reminder → client via pet
      // standalone reminder → client directly
      let client = null;

      if (reminder.Client) {
        // standalone reminder
        client = reminder.Client;
      } else if (reminder.Appointment?.Pet?.Client) {
        // appointment reminder
        client = reminder.Appointment.Pet.Client;
      }

      if (!client) {
        console.warn(`[ReminderJob] No client found for reminder ${reminder.id} — skipping`);
        await reminder.update({ status: 'failed' });
        continue;
      }

      if (!client.fcm_token) {
        console.warn(`[ReminderJob] Client ${client.id} has no FCM token — skipping`);

        // log the failure
        await NotificationLog.create({
          reminder_id:   reminder.id,
          client_id:     client.id,
          fcm_token:     'NO_TOKEN',
          status:        'failed',
          error_message: 'Client has no FCM token registered',
          sent_at:       new Date()
        });

        await reminder.update({ status: 'failed' });
        continue;
      }

      // send the push notification
      const result = await sendPushNotification({
        fcm_token: client.fcm_token,
        title:     reminder.title,
        message:   reminder.message
      });

      // log the result regardless of success or failure
      await NotificationLog.create({
        reminder_id:    reminder.id,
        client_id:      client.id,
        fcm_token:      client.fcm_token,
        fcm_message_id: result.success ? result.message_id : null,
        status:         result.success ? 'delivered' : 'failed',
        error_message:  result.success ? null : result.error,
        sent_at:        new Date()
      });

      // update reminder status
      await reminder.update({
        status: result.success ? 'sent' : 'failed'
      });

      console.log(
        `[ReminderJob] Reminder ${reminder.id} → ${result.success ? '✅ sent' : '❌ failed'}`
      );
    }

  } catch (error) {
    console.error('[ReminderJob] Error processing reminders:', error.message);
  }
};

// start the job — runs every 60 seconds
const startReminderJob = () => {
  console.log('[ReminderJob] Started — checking every 60 seconds');

  // run immediately on start then every minute
  processReminders();
  setInterval(processReminders, 60 * 1000);
};

module.exports = { startReminderJob, processReminders };