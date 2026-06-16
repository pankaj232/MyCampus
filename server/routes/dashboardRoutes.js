const express = require('express');
const { getStudentDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/student', protect, getStudentDashboard);

module.exports = router;
