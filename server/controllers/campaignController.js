const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const asyncHandler = require('../utils/asyncHandler');
const { completeCampaignById } = require('../utils/completeCampaign');

const createCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.create({ ...req.body, creator: req.user._id });
  const populated = await Campaign.findById(campaign._id).populate('creator', 'name email department');

  res.status(201).json({ success: true, data: populated });
});

const getCampaigns = asyncHandler(async (req, res) => {
  const { search, category, sort, status, creator } = req.query;
  const filter = {};

  if (req.user?.role !== 'admin') {
    filter.status = { $in: ['active', 'completed'] };
  } else if (status) {
    filter.status = status;
  }

  if (category) filter.category = category;
  if (creator) filter.creator = creator;
  if (search) filter.$text = { $search: search };

  let sortOption = { raisedAmount: -1 };
  if (sort === 'raised-asc') sortOption = { raisedAmount: 1 };
  if (sort === 'deadline') sortOption = { deadline: 1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };

  const campaigns = await Campaign.find(filter)
    .populate('creator', 'name email department')
    .sort(sortOption);

  res.json({ success: true, count: campaigns.length, data: campaigns });
});

const getCampaignById = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id).populate('creator', 'name email department year');

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  const isVisible =
    ['active', 'completed'].includes(campaign.status) ||
    req.user?.role === 'admin' ||
    String(campaign.creator._id) === String(req.user?._id);

  if (!isVisible) {
    return res.status(403).json({ success: false, message: 'Campaign not available' });
  }

  const donations = await Donation.find({ campaign: campaign._id })
    .populate('donor', 'name email department')
    .sort({ donatedAt: -1 })
    .limit(20);

  res.json({
    success: true,
    data: { ...campaign.toObject(), recentDonations: donations },
  });
});

const updateCampaign = asyncHandler(async (req, res) => {
  let campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  if (String(campaign.creator) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this campaign' });
  }

  const { raisedAmount, status, ...updates } = req.body;
  campaign = await Campaign.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('creator', 'name email department');

  res.json({ success: true, data: campaign });
});

const deleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  if (String(campaign.creator) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this campaign' });
  }

  await Donation.deleteMany({ campaign: campaign._id });
  await campaign.deleteOne();

  res.json({ success: true, message: 'Campaign deleted successfully' });
});

const donateToCampaign = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  if (campaign.status !== 'active') {
    return res.status(400).json({ success: false, message: 'Campaign is not active for donations' });
  }

  if (new Date() > new Date(campaign.deadline)) {
    return res.status(400).json({ success: false, message: 'Campaign deadline has passed' });
  }

  if (!amount || amount < 1) {
    return res.status(400).json({ success: false, message: 'Valid donation amount is required' });
  }

  const donation = await Donation.create({
    donor: req.user._id,
    campaign: campaign._id,
    amount,
  });

  campaign.raisedAmount += amount;
  await campaign.save();

  const populated = await Donation.findById(donation._id)
    .populate('donor', 'name email')
    .populate('campaign', 'title raisedAmount goalAmount');

  res.status(201).json({ success: true, data: populated });
});

const completeCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  if (String(campaign.creator) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Only the campaign creator can complete it' });
  }

  if (campaign.status !== 'active') {
    return res.status(400).json({ success: false, message: 'Only active campaigns can be completed' });
  }

  const completed = await completeCampaignById(campaign._id);

  if (!completed) {
    return res.status(400).json({ success: false, message: 'Campaign could not be completed' });
  }

  const populated = await Campaign.findById(completed._id).populate('creator', 'name email department');

  res.json({
    success: true,
    message: `₹${completed.raisedAmount} transferred to your account balance`,
    data: populated,
  });
});

const getCampaignContributors = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Campaign not found' });
  }

  const contributors = await Donation.find({ campaign: campaign._id })
    .populate('donor', 'name email department year')
    .sort({ donatedAt: -1 });

  res.json({ success: true, count: contributors.length, data: contributors });
});

module.exports = {
  createCampaign,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  donateToCampaign,
  completeCampaign,
  getCampaignContributors,
};
