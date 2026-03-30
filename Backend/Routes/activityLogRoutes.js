const express = require('express');
const router = express.Router();
const { getRoleActivities } = require('../Controller/activityLogController');
const { verifyAccessToken } = require('../Middleware/authMiddleware');

router.get('/', verifyAccessToken, getRoleActivities);

module.exports = router;
