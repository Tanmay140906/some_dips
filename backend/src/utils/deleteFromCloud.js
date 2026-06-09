const cloudinary = require('../config/cloudinary');

/**
 * Delete a file from Cloudinary by its public ID
 * @param {string} publicId - Cloudinary public ID
 * @param {string} resourceType - 'image' or 'video'
 */
const deleteFromCloud = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error(`Failed to delete from Cloudinary: ${publicId}`, error.message);
  }
};

module.exports = deleteFromCloud;
