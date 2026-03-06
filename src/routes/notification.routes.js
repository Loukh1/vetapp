const express = require('express');
const router = express.Router();
const { getAllLogs, getClientLogs, getStats, sendTestNotification } = require('../controllers/notificationLog.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');

router.use(authenticate);

router.get('/logs',                    authorizeRoles('admin'),                        getAllLogs);
router.get('/logs/stats',              authorizeRoles('admin'),                        getStats);
router.get('/logs/client/:clientId',   authorizeRoles('admin', 'client'),              getClientLogs);
router.post('/test',                   authorizeRoles('admin'),                        sendTestNotification);

module.exports = router;