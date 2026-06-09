const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    media: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Media',
      required: true,
    },
  },
  { timestamps: true }
);

// One user can like one media only once
likeSchema.index({ user: 1, media: 1 }, { unique: true });

module.exports = mongoose.model('Like', likeSchema);
