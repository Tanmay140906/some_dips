const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      required: true,
    },
    originalName: {
      type: String,
      default: '',
    },
    size: {
      type: Number,
      default: 0,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    downloadsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

mediaSchema.index({ event: 1 });
mediaSchema.index({ uploadedBy: 1 });
mediaSchema.index({ visibility: 1 });

module.exports = mongoose.model('Media', mediaSchema);
