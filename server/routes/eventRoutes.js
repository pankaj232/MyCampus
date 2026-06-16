const express = require('express');
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getEventParticipants,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');

const router = express.Router();

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getEvents);
router.get('/:id', optionalAuth, getEventById);

router.post('/', protect, handleUpload('image'), createEvent);
router.put('/:id', protect, handleUpload('image'), updateEvent);
router.delete('/:id', protect, deleteEvent);
router.post('/:id/register', protect, registerForEvent);
router.get('/:id/participants', protect, getEventParticipants);

module.exports = router;
