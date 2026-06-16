const Event = require('../models/Event');
const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Registration = require('../models/Registration');
const Donation = require('../models/Donation');
const asyncHandler = require('../utils/asyncHandler');

const approveEvent = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
  }

  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('organizer', 'name email');

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  res.json({ success: true, data: event });
});

const approveCampaign = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['active', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be active or rejected' });
  }

  const campaign = await Campaign.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('creator', 'name email');

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  res.json({ success: true, data: campaign });
});

const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalEvents,
    pendingEvents,
    approvedEvents,
    totalCampaigns,
    pendingCampaigns,
    activeCampaigns,
    totalDonations,
    totalRaised,
    totalRegistrations,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'pending' }),
    Event.countDocuments({ status: 'approved' }),
    Campaign.countDocuments(),
    Campaign.countDocuments({ status: 'pending' }),
    Campaign.countDocuments({ status: 'active' }),
    Donation.countDocuments(),
    Donation.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Registration.countDocuments(),
  ]);

  const recentEvents = await Event.find()
    .populate('organizer', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  const recentCampaigns = await Campaign.find()
    .populate('creator', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalEvents,
      pendingEvents,
      approvedEvents,
      totalCampaigns,
      pendingCampaigns,
      activeCampaigns,
      totalDonations,
      totalRaised: totalRaised[0]?.total || 0,
      totalRegistrations,
      recentEvents,
      recentCampaigns,
    },
  });
});

const deleteContent = asyncHandler(async (req, res) => {
  const { type, id } = req.params;

  if (type === 'event') {
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    await Registration.deleteMany({ event: id });
    await event.deleteOne();
  } else if (type === 'campaign') {
    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    await Donation.deleteMany({ campaign: id });
    await campaign.deleteOne();
  } else {
    return res.status(400).json({ success: false, message: 'Invalid content type' });
  }

  res.json({ success: true, message: `${type} deleted successfully` });
});

module.exports = {
  approveEvent,
  approveCampaign,
  getAdminStats,
  deleteContent,
};
