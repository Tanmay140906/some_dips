const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { getEventMedia } = require('../controllers/mediaController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const { handleUploadSingle } = require('../middleware/uploadMiddleware');

// GET /api/events
router.get('/', optionalAuth, getEvents);

// GET /api/events/:eventId
router.get('/:eventId', optionalAuth, getEventById);

// GET /api/events/:eventId/media
router.get('/:eventId/media', optionalAuth, getEventMedia);

// POST /api/events — admin and club_member only
router.post(
  '/',
  protect,
  allowRoles('admin', 'club_member'),
  handleUploadSingle,
  [
    body('name').trim().notEmpty().withMessage('Event name is required'),
    body('date').notEmpty().withMessage('Event date is required').isISO8601().withMessage('Invalid date format'),
    body('category').trim().notEmpty().withMessage('Event category is required'),
    body('visibility').optional().isIn(['public', 'private']).withMessage('Visibility must be public or private'),
  ],
  createEvent
);

// PUT /api/events/:eventId
router.put(
  '/:eventId',
  protect,
  allowRoles('admin', 'club_member'),
  handleUploadSingle,
  [
    body('date').optional().isISO8601().withMessage('Invalid date format'),
    body('visibility').optional().isIn(['public', 'private']).withMessage('Visibility must be public or private'),
  ],
  updateEvent
);

// DELETE /api/events/:eventId
router.delete('/:eventId', protect, allowRoles('admin', 'club_member'), deleteEvent);

module.exports = router;
