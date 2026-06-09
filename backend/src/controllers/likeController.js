const Like = require('../models/Like');
const Media = require('../models/Media');
const Event = require('../models/Event');

// @desc    Toggle like / unlike on a media item
// @route   POST /api/media/:mediaId/like
// @access  Private (any logged-in user)
const toggleLike = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId).populate('event', 'visibility createdBy');
    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    // Check access for private media
    if (media.visibility === 'private') {
      const isAdmin = req.user.role === 'admin';
      const isEventCreator = media.event?.createdBy?.toString() === req.user._id.toString();
      if (!isAdmin && !isEventCreator) {
        return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
      }
    }

    const existingLike = await Like.findOne({ user: req.user._id, media: media._id });

    let liked;
    if (existingLike) {
      // Unlike
      await existingLike.deleteOne();
      await Media.findByIdAndUpdate(media._id, { $inc: { likesCount: -1 } });
      liked = false;
    } else {
      // Like
      await Like.create({ user: req.user._id, media: media._id });
      await Media.findByIdAndUpdate(media._id, { $inc: { likesCount: 1 } });
      liked = true;
    }

    const updatedMedia = await Media.findById(media._id).select('likesCount');

    res.status(200).json({
      success: true,
      data: { liked, likesCount: updatedMedia.likesCount },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { toggleLike };
