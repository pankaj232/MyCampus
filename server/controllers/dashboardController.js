const Event = require('../models/Event');
const Campaign = require('../models/Campaign');
const Registration = require('../models/Registration');
const Donation = require('../models/Donation');
const asyncHandler = require('../utils/asyncHandler');

const getStudentDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [eventsCreated, eventsRegistered, campaignsCreated, donationsMade] = await Promise.all([
    Event.find({ organizer: userId }).sort({ createdAt: -1 }),
    Registration.find({ student: userId })
      .populate({ path: 'event', populate: { path: 'organizer', select: 'name' } })
      .sort({ registeredAt: -1 }),
    Campaign.find({ creator: userId }).sort({ createdAt: -1 }),
    Donation.find({ donor: userId })
      .populate('campaign', 'title category goalAmount raisedAmount')
      .sort({ donatedAt: -1 }),
  ]);

  const totalDonated = donationsMade.reduce((sum, d) => sum + d.amount, 0);

  const eventStats = {
    totalCreated: eventsCreated.length,
    approved: eventsCreated.filter((e) => e.status === 'approved').length,
    pending: eventsCreated.filter((e) => e.status === 'pending').length,
    totalRegistered: eventsRegistered.length,
  };

  const campaignStats = {
    totalCreated: campaignsCreated.length,
    active: campaignsCreated.filter((c) => c.status === 'active').length,
    completed: campaignsCreated.filter((c) => c.status === 'completed').length,
    totalRaised: campaignsCreated.reduce((sum, c) => sum + c.raisedAmount, 0),
  };

  res.json({
    success: true,
    data: {
      eventsCreated,
      eventsRegistered,
      campaignsCreated,
      donationsMade,
      totalDonated,
      eventStats,
      campaignStats,
    },
  });
});

module.exports = { getStudentDashboard };
