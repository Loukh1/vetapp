// server.js
require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const { initFirebase } = require('./src/config/firebase');
const { startReminderJob } = require('./src/jobs/reminder.job');
require('./src/models/index');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();
  initFirebase();

  app.listen(PORT,"0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);

    // start reminder job after server is up
    startReminderJob();
  });
};

startServer();
