const Media = require('../models/Media');
const Event = require('../models/Event');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Favourite = require('../models/Favourite');
const uploadToCloud = require('../utils/uploadToCloud');
const deleteFromCloud = require('../utils/deleteFromCloud');

// Helper: check if user can access private media/event
const canAccessPrivate = (user, event) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (event.createdBy.toString() === user._id.toString()) return true;
  return false;
};

// @desc    Get all media for an event
// @route   GET /api/events/:eventId/media
// @access  Public (with access control for private)
const getEventMedia = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.visibility === 'private' && !canAccessPrivate(req.user, event)) {
      return res.status(403).json({ success: false, message: 'Access denied. Private event.' });
    }

    // Viewers and guests can only see public media
    let mediaFilter = { event: event._id };
    if (!req.user || req.user.role === 'viewer') {
      mediaFilter.visibility = 'public';
    } else if (req.user.role === 'club_member') {
      // Club members see public media + their own private media
      mediaFilter.$or = [
        { visibility: 'public' },
        { visibility: 'private', uploadedBy: req.user._id },
      ];
    }
    // Admin sees all

    const media = await Media.find(mediaFilter)
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload media files to an event
// @route   POST /api/media/upload
// @access  Private (admin, club_member only — viewers CANNOT upload)
const uploadMedia = async (req, res, next) => {
  try {
    const { eventId, visibility } = req.body;

    if (!eventId) {
      return res.status(400).json({ success: false, message: 'eventId is required' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one media file is required' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Club members can only upload to their own events
    if (req.user.role === 'club_member') {
      if (event.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Club members can only upload media to their own events',
        });
      }
    }

    const mediaVisibility = ['public', 'private'].includes(visibility) ? visibility : 'public';

    const uploadedMedia = [];
    const errors = [];

    for (const file of req.files) {
      try {
        const isVideo = file.mimetype.startsWith('video/');
        const resourceType = isVideo ? 'video' : 'image';
        const folder = `events/${eventId}`;

        const result = await uploadToCloud(file.buffer, folder, resourceType);

        const media = await Media.create({
          event: eventId,
          uploadedBy: req.user._id,
          url: result.url,
          publicId: result.publicId,
          mediaType: isVideo ? 'video' : 'image',
          originalName: file.originalname,
          size: file.size,
          visibility: mediaVisibility,
        });

        uploadedMedia.push(media);
      } catch (uploadError) {
        errors.push({ file: file.originalname, error: uploadError.message });
      }
    }

    res.status(201).json({
      success: true,
      message: `${uploadedMedia.length} file(s) uploaded successfully${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: uploadedMedia,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single media item
// @route   GET /api/media/:mediaId
// @access  Public (with access control for private)
const getMediaById = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId)
      .populate('uploadedBy', 'name email role')
      .populate('event', 'name visibility createdBy');

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (media.visibility === 'private' && !canAccessPrivate(req.user, media.event)) {
      return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
    }

    res.status(200).json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a media item
// @route   DELETE /api/media/:mediaId
// @access  Private (admin, media uploader, or event creator)
const deleteMedia = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId).populate('event', 'createdBy');

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isUploader = media.uploadedBy.toString() === req.user._id.toString();
    const isEventCreator = media.event.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isUploader && !isEventCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this media' });
    }

    // Delete from cloud
    const resourceType = media.mediaType === 'video' ? 'video' : 'image';
    await deleteFromCloud(media.publicId, resourceType);

    // Cleanup associated data
    await Promise.all([
      Comment.deleteMany({ media: media._id }),
      Like.deleteMany({ media: media._id }),
      Favourite.deleteMany({ media: media._id }),
      Media.findByIdAndDelete(media._id),
    ]);

    res.status(200).json({ success: true, message: 'Media deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Download a media item
// @route   GET /api/media/:mediaId/download
// @access  Public (respects visibility)
const downloadMedia = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId).populate('event', 'visibility createdBy');

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (media.visibility === 'private' && !canAccessPrivate(req.user, media.event)) {
      return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
    }

    // Increment download count
    await Media.findByIdAndUpdate(media._id, { $inc: { downloadsCount: 1 } });

    res.status(200).json({
      success: true,
      data: { downloadUrl: media.url },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get shareable link for media
// @route   GET /api/media/:mediaId/share
// @access  Public
const shareMedia = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId).populate('event', 'visibility createdBy');

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (media.visibility === 'private' && !canAccessPrivate(req.user, media.event)) {
      return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
    }

    const shareUrl = `${process.env.FRONTEND_URL}/media/${media._id}`;
    res.status(200).json({ success: true, data: { shareUrl } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEventMedia, uploadMedia, getMediaById, deleteMedia, downloadMedia, shareMedia };
