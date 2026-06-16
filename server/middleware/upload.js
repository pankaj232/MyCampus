const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { isCloudinaryConfigured, configureCloudinary } = require('../config/cloudinary');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    configureCloudinary();
    const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    cloudinary.uploader.upload(
      dataUri,
      { folder: `mycampus/${folder}`, resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });

const handleUpload = (fieldName) => async (req, res, next) => {
  upload.single(fieldName)(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (req.file) {
      if (isCloudinaryConfigured()) {
        try {
          const result = await uploadToCloudinary(req.file, fieldName);
          req.body.imageUrl = result.secure_url;
        } catch (error) {
          console.error('Cloudinary upload failed:', error.message || error);
          const message =
            error.message?.includes('Invalid cloud_name')
              ? 'Invalid Cloudinary cloud name. Use the exact Cloud Name from Cloudinary Dashboard > Settings > API Keys (not your app name).'
              : error.message || 'Image upload failed';
          return res.status(500).json({ success: false, message });
        }
      } else {
        req.body.imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }
    }
    next();
  });
};

module.exports = { upload, handleUpload };
