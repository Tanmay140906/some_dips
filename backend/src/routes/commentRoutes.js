const express = require('express');
const router = express.Router();
const { deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// DELETE /api/comments/:commentId
router.delete('/:commentId', protect, deleteComment);

module.exports = router;
