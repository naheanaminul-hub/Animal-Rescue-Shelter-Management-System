const multer = require('multer');
const { uploadImageBuffer } = require('../config/cloudinary');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype && ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    const error = new Error('Only JPG, PNG, WEBP, or GIF image files are allowed.');
    error.statusCode = 400;
    cb(error, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

/**
 * Express middleware that parses a single image field and uploads it
 * to Cloudinary (or local dev storage when Cloudinary keys are unset).
 */
const uploadSingleImage = (fieldName = 'image', folder = 'general') => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, async (err) => {
      if (err) {
        return next(err);
      }

      if (!req.file) {
        return next();
      }

      try {
        req.uploadedImage = await uploadImageBuffer(req.file, folder, req);
        return next();
      } catch (uploadError) {
        uploadError.statusCode = 502;
        uploadError.message = `Image upload failed: ${uploadError.message}`;
        return next(uploadError);
      }
    });
  };
};

module.exports = {
  upload,
  uploadSingleImage,
};
