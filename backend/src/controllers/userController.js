const User = require('../models/User');
const Favourite = require('../models/Favourite');
const Media = require('../models/Media');

// @desc    Get current user's profile
// @route   GET /api/users/me
// @access  Private
const getMyProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's favourite media
// @route   GET /api/users/me/favourites
// @access  Private
const getMyFavourites = async (req, res, next) => {
  try {
    const favourites = await Favourite.find({ user: req.user._id })
      .populate({
        path: 'media',
        populate: [
          { path: 'uploadedBy', select: 'name email role' },
          { path: 'event', select: 'name visibility' },
        ],
      })
      .sort({ createdAt: -1 });

    // Filter out any nulls (deleted media)
    const validFavourites = favourites.filter((f) => f.media !== null);

    res.status(200).json({ success: true, data: validFavourites.map((f) => f.media) });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyProfile, getMyFavourites };
