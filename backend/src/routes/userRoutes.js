const express = require('express');
const router = express.Router();
const { getMyProfile, getMyFavourites } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/users/me
router.get('/me', protect, getMyProfile);

// GET /api/users/me/favourites
router.get('/me/favourites', protect, getMyFavourites);

module.exports = router;
