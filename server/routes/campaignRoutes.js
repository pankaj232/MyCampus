const express = require('express');
const {
  createCampaign,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  donateToCampaign,
  completeCampaign,
  getCampaignContributors,
} = require('../controllers/campaignController');
const { protect } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');

const router = express.Router();

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getCampaigns);
router.get('/:id', optionalAuth, getCampaignById);

router.post('/', protect, handleUpload('image'), createCampaign);
router.put('/:id', protect, handleUpload('image'), updateCampaign);
router.delete('/:id', protect, deleteCampaign);
router.post('/:id/donate', protect, donateToCampaign);
router.put('/:id/complete', protect, completeCampaign);
router.get('/:id/contributors', protect, getCampaignContributors);

module.exports = router;
