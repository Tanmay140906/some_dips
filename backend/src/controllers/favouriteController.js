const Favourite = require('../models/Favourite');
const Media = require('../models/Media');

// @desc    Toggle add / remove from favourites
// @route   POST /api/media/:mediaId/favourite
// @access  Private (any logged-in user)
const toggleFavourite = async (req, res, next) => {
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

    const existingFav = await Favourite.findOne({ user: req.user._id, media: media._id });

    let favourited;
    if (existingFav) {
      await existingFav.deleteOne();
      favourited = false;
    } else {
      await Favourite.create({ user: req.user._id, media: media._id });
      favourited = true;
    }

    res.status(200).json({
      success: true,
      data: { favourited },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { toggleFavourite };
