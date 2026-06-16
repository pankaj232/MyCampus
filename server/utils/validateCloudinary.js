const cloudinary = require('../config/cloudinary');
const { getCloudinaryCredentials, isCloudinaryConfigured, configureCloudinary } = require('../config/cloudinary');

const validateCloudinary = async () => {
  if (!isCloudinaryConfigured()) {
    console.warn('Cloudinary not configured — image uploads will use local base64 fallback.');
    return false;
  }

  configureCloudinary();

  try {
    await cloudinary.api.ping();
    console.log('Cloudinary connected successfully');
    return true;
  } catch (error) {
    const { cloud_name } = getCloudinaryCredentials();
    console.error(`Cloudinary connection failed: ${error.message || error}`);
    if (error.message?.includes('Invalid cloud_name')) {
      console.error(
        `The cloud name "${cloud_name}" is invalid. Copy the exact "Cloud name" from https://console.cloudinary.com/settings/api-keys`
      );
    }
    return false;
  }
};

module.exports = validateCloudinary;
