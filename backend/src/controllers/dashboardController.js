const Event = require('../models/Event');
const Media = require('../models/Media');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private (admin, club_member)
const getDashboardStats = async (req, res, next) => {
  try {
    let eventFilter = {};
    let mediaFilter = {};

    if (req.user.role === 'club_member') {
      eventFilter = { createdBy: req.user._id };
      mediaFilter = { uploadedBy: req.user._id };
    }
    // Admin: no filter, platform-wide stats

    const [
      totalEvents,
      totalMedia,
      publicMedia,
      privateMedia,
    ] = await Promise.all([
      Event.countDocuments(eventFilter),
      Media.countDocuments(mediaFilter),
      Media.countDocuments({ ...mediaFilter, visibility: 'public' }),
      Media.countDocuments({ ...mediaFilter, visibility: 'private' }),
    ]);

    // Aggregate likes, comments, downloads for the relevant media
    const mediaDocs = await Media.find(mediaFilter).select('likesCount commentsCount downloadsCount');
    const totalLikes = mediaDocs.reduce((sum, m) => sum + m.likesCount, 0);
    const totalComments = mediaDocs.reduce((sum, m) => sum + m.commentsCount, 0);
    const totalDownloads = mediaDocs.reduce((sum, m) => sum + m.downloadsCount, 0);

    res.status(200).json({
      success: true,
      data: {
        totalEvents,
        totalMedia,
        publicMedia,
        privateMedia,
        totalLikes,
        totalComments,
        totalDownloads,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get events for dashboard (my events or all)
// @route   GET /api/dashboard/my-events
// @access  Private (admin, club_member)
const getMyEvents = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'club_member') {
      filter = { createdBy: req.user._id };
    }
    // Admin sees all events

    const events = await Event.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    // Attach media count to each event
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const mediaCount = await Media.countDocuments({ event: event._id });
        return { ...event.toObject(), mediaCount };
      })
    );

    res.status(200).json({ success: true, data: eventsWithCounts });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getMyEvents };
