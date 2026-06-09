const Comment = require('../models/Comment');
const Media = require('../models/Media');
const Event = require('../models/Event');

// Helper: check if user can access media
const canAccessMedia = async (media, user) => {
  if (media.visibility === 'public') return true;
  if (!user) return false;
  if (user.role === 'admin') return true;
  const event = await Event.findById(media.event);
  if (!event) return false;
  return event.createdBy.toString() === user._id.toString();
};

// @desc    Add a comment to media
// @route   POST /api/media/:mediaId/comment
// @access  Private (any logged-in user)
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const media = await Media.findById(req.params.mediaId);
    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (!(await canAccessMedia(media, req.user))) {
      return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
    }

    const comment = await Comment.create({
      user: req.user._id,
      media: media._id,
      text: text.trim(),
    });

    // Increment comment count
    await Media.findByIdAndUpdate(media._id, { $inc: { commentsCount: 1 } });

    await comment.populate('user', 'name role');

    res.status(201).json({ success: true, message: 'Comment added', data: comment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all comments for a media item
// @route   GET /api/media/:mediaId/comments
// @access  Public (respects media visibility)
const getComments = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.mediaId);
    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (!(await canAccessMedia(media, req.user))) {
      return res.status(403).json({ success: false, message: 'Access denied. Private media.' });
    }

    const comments = await Comment.find({ media: media._id })
      .populate('user', 'id name role')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private (admin, comment owner, media uploader, event creator)
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const media = await Media.findById(comment.media).populate('event', 'createdBy');
    if (!media) {
      return res.status(404).json({ success: false, message: 'Associated media not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isMediaUploader = media.uploadedBy.toString() === req.user._id.toString();
    const isEventCreator = media.event?.createdBy?.toString() === req.user._id.toString();

    if (!isAdmin && !isCommentOwner && !isMediaUploader && !isEventCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();

    // Decrement comment count
    await Media.findByIdAndUpdate(media._id, { $inc: { commentsCount: -1 } });

    res.status(200).json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { addComment, getComments, deleteComment };
