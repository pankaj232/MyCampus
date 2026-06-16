const Campaign = require('../models/Campaign');
const User = require('../models/User');

const completeCampaignById = async (campaignId) => {
  const campaign = await Campaign.findById(campaignId);

  if (!campaign || campaign.status !== 'active') {
    return null;
  }

  if (campaign.raisedAmount > 0) {
    await User.findByIdAndUpdate(campaign.creator, {
      $inc: { accountBalance: campaign.raisedAmount },
    });
  }

  campaign.status = 'completed';
  await campaign.save();

  return campaign;
};

const processExpiredCampaigns = async () => {
  const expired = await Campaign.find({
    status: 'active',
    deadline: { $lt: new Date() },
  });

  for (const campaign of expired) {
    await completeCampaignById(campaign._id);
  }

  return expired.length;
};

module.exports = { completeCampaignById, processExpiredCampaigns };
