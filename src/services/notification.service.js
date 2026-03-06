const { getFirebaseAdmin } = require('../config/firebase');

// Send a single push notification to a device
const sendPushNotification = async ({ fcm_token, title, message }) => {
  try {
    const admin = getFirebaseAdmin();

    const firebaseMessage = {
      notification: {
        title,
        body: message
      },
      data: {
        title,
        body: message,
        click_action: 'FLUTTER_NOTIFICATION_CLICK'
      },
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          priority: 'high',
          channel_id: 'vetapp_reminders'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1
          }
        }
      },
      token: fcm_token
    };

    const response = await admin.messaging().send(firebaseMessage);
    return { success: true, message_id: response };

  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send to multiple devices at once (future use)
const sendMultiplePushNotifications = async (notifications) => {
  const results = await Promise.allSettled(
    notifications.map(n => sendPushNotification(n))
  );
  return results;
};

module.exports = { sendPushNotification, sendMultiplePushNotifications };