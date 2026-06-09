const mongoose = require('mongoose');

const favouriteSchema = new mongoose.Schema(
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

// One user can favourite one media only once
favouriteSchema.index({ user: 1, media: 1 }, { unique: true });

module.exports = mongoose.model('Favourite', favouriteSchema);
