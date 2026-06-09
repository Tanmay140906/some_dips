const cloudinary = require('../config/cloudinary');

/**
 * Upload a file buffer to Cloudinary
 * @param {Buffer} fileBuffer - file buffer from multer memoryStorage
 * @param {string} folder - cloudinary folder name
 * @param {string} resourceType - 'image' or 'video' or 'auto'
 * @returns {Promise<{url, publicId}>}
 */
const uploadToCloud = (fileBuffer, folder = 'event-media', resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    uploadStream.end(fileBuffer);
  });
};

module.exports = uploadToCloud;
