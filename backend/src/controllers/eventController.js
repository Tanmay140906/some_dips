const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const Media = require('../models/Media');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Favourite = require('../models/Favourite');
const uploadToCloud = require('../utils/uploadToCloud');
const deleteFromCloud = require('../utils/deleteFromCloud');

// @desc    Get all events with filtering and sorting
// @route   GET /api/events
// @access  Public (with role-based visibility)
const getEvents = async (req, res, next) => {
  try {
    const { search, sortBy, category } = req.query;

    const filter = {};

    // Role-based visibility filter
    if (!req.user) {
      // Guest: public only
      filter.visibility = 'public';
    } else if (req.user.role === 'viewer') {
      // Viewer: public only
      filter.visibility = 'public';
    } else if (req.user.role === 'club_member') {
      // Club member: public + their own private
      filter.$or = [{ visibility: 'public' }, { visibility: 'private', createdBy: req.user._id }];
    }
    // Admin: no visibility filter, sees all

    if (category) filter.category = { $regex: category, $options: 'i' };
    if (search) {
      filter.$and = filter.$and || [];
      filter.$and.push({ name: { $regex: search, $options: 'i' } });
    }

    // Sorting
    const sortOptions = {
      name: { name: 1 },
      date: { date: -1 },
      category: { category: 1 },
    };
    const sort = sortOptions[sortBy] || { createdAt: -1 };

    const events = await Event.find(filter)
      .populate('createdBy', 'name email role')
      .sort(sort);

    res.status(200).json({ success: true, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:eventId
// @access  Public (with access control for private)
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId).populate('createdBy', 'name email role');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.visibility === 'private') {
      if (!req.user) {
        return res.status(403).json({ success: false, message: 'Access denied. Private event.' });
      }
      const isAdmin = req.user.role === 'admin';
      const isCreator = event.createdBy._id.toString() === req.user._id.toString();
      if (!isAdmin && !isCreator) {
        return res.status(403).json({ success: false, message: 'Access denied. Private event.' });
      }
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (admin, club_member)
const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { name, description, date, category, visibility } = req.body;

    let coverImage = '';
    let coverImagePublicId = '';

    if (req.file) {
      const result = await uploadToCloud(req.file.buffer, 'event-covers', 'image');
      coverImage = result.url;
      coverImagePublicId = result.publicId;
    }

    const event = await Event.create({
      name,
      description,
      date,
      category,
      visibility: visibility || 'public',
      coverImage,
      coverImagePublicId,
      createdBy: req.user._id,
    });

    await event.populate('createdBy', 'name email role');

    res.status(201).json({ success: true, message: 'Event created successfully', data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event
// @route   PUT /api/events/:eventId
// @access  Private (admin or event creator club_member)
const updateEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isCreator = event.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    const { name, description, date, category, visibility } = req.body;

    if (name) event.name = name;
    if (description !== undefined) event.description = description;
    if (date) event.date = date;
    if (category) event.category = category;
    if (visibility) event.visibility = visibility;

    // Handle cover image update
    if (req.file) {
      // Delete old cover if exists
      if (event.coverImagePublicId) {
        await deleteFromCloud(event.coverImagePublicId, 'image');
      }
      const result = await uploadToCloud(req.file.buffer, 'event-covers', 'image');
      event.coverImage = result.url;
      event.coverImagePublicId = result.publicId;
    }

    await event.save();
    await event.populate('createdBy', 'name email role');

    res.status(200).json({ success: true, message: 'Event updated successfully', data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event and all associated data
// @route   DELETE /api/events/:eventId
// @access  Private (admin or event creator club_member)
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isCreator = event.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    // Delete event cover image from cloud
    if (event.coverImagePublicId) {
      await deleteFromCloud(event.coverImagePublicId, 'image');
    }

    // Get all media for this event and delete from cloud
    const mediaList = await Media.find({ event: event._id });
    for (const media of mediaList) {
      const resourceType = media.mediaType === 'video' ? 'video' : 'image';
      await deleteFromCloud(media.publicId, resourceType);
    }

    const mediaIds = mediaList.map((m) => m._id);

    // Cleanup all associated data
    await Promise.all([
      Media.deleteMany({ event: event._id }),
      Comment.deleteMany({ media: { $in: mediaIds } }),
      Like.deleteMany({ media: { $in: mediaIds } }),
      Favourite.deleteMany({ media: { $in: mediaIds } }),
      Event.findByIdAndDelete(event._id),
    ]);

    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
