const express = require('express');
const router = express.Router();
const {
  uploadMedia,
  getMediaById,
  deleteMedia,
  downloadMedia,
  shareMedia,
} = require('../controllers/mediaController');
const { addComment, getComments } = require('../controllers/commentController');
const { toggleLike } = require('../controllers/likeController');
const { toggleFavourite } = require('../controllers/favouriteController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const { handleUploadMedia } = require('../middleware/uploadMiddleware');

// POST /api/media/upload — admin and club_member only (viewers CANNOT upload)
router.post(
  '/upload',
  protect,
  allowRoles('admin', 'club_member'),
  handleUploadMedia,
  uploadMedia
);

// GET /api/media/:mediaId
router.get('/:mediaId', optionalAuth, getMediaById);

// DELETE /api/media/:mediaId
router.delete('/:mediaId', protect, deleteMedia);

// GET /api/media/:mediaId/download
router.get('/:mediaId/download', optionalAuth, downloadMedia);

// GET /api/media/:mediaId/share
router.get('/:mediaId/share', optionalAuth, shareMedia);

// POST /api/media/:mediaId/like — any logged-in user
router.post('/:mediaId/like', protect, toggleLike);

// POST /api/media/:mediaId/comment — any logged-in user
router.post('/:mediaId/comment', protect, addComment);

// GET /api/media/:mediaId/comments
router.get('/:mediaId/comments', optionalAuth, getComments);

// POST /api/media/:mediaId/favourite — any logged-in user
router.post('/:mediaId/favourite', protect, toggleFavourite);

module.exports = router;
