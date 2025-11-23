require("dotenv").config();
const cloudinary = require("cloudinary").v2;
const logger = require("../utils/logger"); // <-- ADD LOGGER

function CloudinaryConnect() {
  try {
    // Check required env variables
    if (!process.env.CLOUDINARY_NAME ||
        !process.env.CLOUDINARY_API_KEY ||
        !process.env.CLOUDINARY_API_SECRET) 
    {
      logger.error("Cloudinary ENV variables missing.");
      return;
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true, // Always use https
    });

    logger.info(`Cloudinary initialized for cloud: ${process.env.CLOUDINARY_NAME}`);
  } catch (error) {
    logger.error("Error configuring Cloudinary:", { error: error.message });
  }
}

module.exports = { CloudinaryConnect };
