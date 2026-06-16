const express = require('express');
const {
  approveEvent,
  approveCampaign,
  getAdminStats,
  deleteContent,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.put('/events/:id/approve', approveEvent);
router.put('/campaigns/:id/approve', approveCampaign);
router.delete('/content/:type/:id', deleteContent);

module.exports = router;
