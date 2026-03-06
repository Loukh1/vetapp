// src/config/firebase.js
const admin = require('firebase-admin');
require('dotenv').config();

const initFirebase = () => {
  try {
    // Avoid re-initializing if already done
    if (admin.apps.length > 0) {
      return admin;
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // .replace handles how dotenv reads the escaped \n in the key
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });

    console.log('Firebase Admin initialized successfully');
    return admin;

  } catch (error) {
    console.error('Firebase initialization failed:', error.message);
    process.exit(1);
  }
};

const getFirebaseAdmin = () => {
  if (admin.apps.length === 0) {
    return initFirebase();
  }
  return admin;
};

module.exports = { initFirebase, getFirebaseAdmin };