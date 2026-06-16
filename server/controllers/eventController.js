const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');

const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({ ...req.body, organizer: req.user._id });
  const populated = await Event.findById(event._id).populate('organizer', 'name email department');

  res.status(201).json({ success: true, data: populated });
});

const getEvents = asyncHandler(async (req, res) => {
  const { search, category, sort, status, organizer } = req.query;
  const filter = {};

  if (req.user?.role !== 'admin') {
    filter.status = 'approved';
  } else if (status) {
    filter.status = status;
  }

  if (category) filter.category = category;
  if (organizer) filter.organizer = organizer;
  if (search) filter.$text = { $search: search };

  let sortOption = { date: 1 };
  if (sort === 'date-desc') sortOption = { date: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };

  const events = await Event.find(filter)
    .populate('organizer', 'name email department')
    .sort(sortOption);

  const eventsWithCount = await Promise.all(
    events.map(async (event) => {
      const registrationCount = await Registration.countDocuments({ event: event._id });
      return { ...event.toObject(), registrationCount };
    })
  );

  res.json({ success: true, count: eventsWithCount.length, data: eventsWithCount });
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('organizer', 'name email department year');

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (event.status !== 'approved' && req.user?.role !== 'admin' && String(event.organizer._id) !== String(req.user?._id)) {
    return res.status(403).json({ success: false, message: 'Event not available' });
  }

  const registrationCount = await Registration.countDocuments({ event: event._id });
  const isRegistered = req.user
    ? !!(await Registration.findOne({ student: req.user._id, event: event._id }))
    : false;

  res.json({
    success: true,
    data: { ...event.toObject(), registrationCount, isRegistered },
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  let event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (String(event.organizer) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
  }

  event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('organizer', 'name email department');

  res.json({ success: true, data: event });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (String(event.organizer) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
  }

  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();

  res.json({ success: true, message: 'Event deleted successfully' });
});

const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (event.status !== 'approved') {
    return res.status(400).json({ success: false, message: 'Event is not approved for registration' });
  }

  if (new Date() > new Date(event.registrationDeadline)) {
    return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
  }

  const registrationCount = await Registration.countDocuments({ event: event._id });
  if (registrationCount >= event.maxParticipants) {
    return res.status(400).json({ success: false, message: 'Event is full' });
  }

  const existing = await Registration.findOne({ student: req.user._id, event: event._id });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Already registered for this event' });
  }

  const registration = await Registration.create({
    student: req.user._id,
    event: event._id,
  });

  const populated = await Registration.findById(registration._id)
    .populate('student', 'name email department year')
    .populate('event', 'title date venue');

  res.status(201).json({ success: true, data: populated });
});

const getEventParticipants = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  if (String(event.organizer) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to view participants' });
  }

  const participants = await Registration.find({ event: event._id })
    .populate('student', 'name email department year')
    .sort({ registeredAt: -1 });

  res.json({ success: true, count: participants.length, data: participants });
});

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getEventParticipants,
};
