const cloudinary = require('cloudinary').v2;

const PLACEHOLDER_VALUES = new Set([
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

const trimEnv = (value) => (typeof value === 'string' ? value.trim() : '');

const getCloudinaryCredentials = () => ({
  cloud_name: trimEnv(process.env.CLOUDINARY_CLOUD_NAME),
  api_key: trimEnv(process.env.CLOUDINARY_API_KEY),
  api_secret: trimEnv(process.env.CLOUDINARY_API_SECRET),
});

const isCloudinaryConfigured = () => {
  const { cloud_name, api_key, api_secret } = getCloudinaryCredentials();
  if (!cloud_name || !api_key || !api_secret) return false;
  if (PLACEHOLDER_VALUES.has(cloud_name) || PLACEHOLDER_VALUES.has(api_key) || PLACEHOLDER_VALUES.has(api_secret)) {
    return false;
  }
  if (api_key.startsWith('your_') || api_secret.startsWith('your_')) return false;
  return true;
};

const configureCloudinary = () => {
  console.log('CLOUDINARY_CLOUD_NAME =', process.env.CLOUDINARY_CLOUD_NAME);
console.log('CLOUDINARY_API_KEY =', process.env.CLOUDINARY_API_KEY);
console.log('CLOUDINARY_API_SECRET exists =', !!process.env.CLOUDINARY_API_SECRET);
  cloudinary.config(getCloudinaryCredentials());
};

configureCloudinary();

module.exports = cloudinary;
module.exports.getCloudinaryCredentials = getCloudinaryCredentials;
module.exports.isCloudinaryConfigured = isCloudinaryConfigured;
module.exports.configureCloudinary = configureCloudinary;
