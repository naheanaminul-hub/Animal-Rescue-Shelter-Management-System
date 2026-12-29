const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

const isCloudinaryConfigured = () => {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  return (
    !PLACEHOLDER_VALUES.has(cloudName) &&
    !PLACEHOLDER_VALUES.has(apiKey) &&
    !PLACEHOLDER_VALUES.has(apiSecret)
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

/**
 * Uploads an image file buffer to Cloudinary when credentials are configured,
 * or saves locally under backend/uploads/<folder>/ as a seamless dev fallback.
 */
const uploadImageBuffer = async (file, folder = 'general', req = null) => {
  if (!file || !file.buffer) {
    return { imageUrl: null, publicId: null, storage: null };
  }

  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `pawguard/${folder}`,
          resource_type: 'image',
          transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
        },
        (error, uploaded) => {
          if (error) return reject(error);
          return resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      imageUrl: result.secure_url,
      publicId: result.public_id,
      storage: 'cloudinary',
    };
  }

  // Local fallback storage for development before Cloudinary keys are added
  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '');
  const uploadsDir = path.resolve(__dirname, '../../uploads', safeFolder);
  fs.mkdirSync(uploadsDir, { recursive: true });

  const ext =
    MIME_EXTENSIONS[file.mimetype] ||
    path.extname(file.originalname || '').toLowerCase() ||
    '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(uploadsDir, filename);

  fs.writeFileSync(fullPath, file.buffer);

  const protocol = req ? req.protocol : 'http';
  const host = req ? req.get('host') : `localhost:${process.env.PORT || 5000}`;

  return {
    imageUrl: `${protocol}://${host}/uploads/${safeFolder}/${filename}`,
    publicId: `local:${safeFolder}/${filename}`,
    storage: 'local',
  };
};

/**
 * Removes an uploaded image from Cloudinary or local fallback storage.
 */
const deleteImageAsset = async (publicId) => {
  if (!publicId) return;

  try {
    if (publicId.startsWith('local:')) {
      const relativePath = publicId.slice('local:'.length);
      const targetPath = path.resolve(__dirname, '../../uploads', relativePath);
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      return;
    }

    if (isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (error) {
    console.warn('Warning: failed to remove previous image asset:', error.message);
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadImageBuffer,
  deleteImageAsset,
};
