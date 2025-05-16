require("dotenv").config();
const cloudinary = require("cloudinary").v2;

function CloudinaryConnect() {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true, // Ensure URLs are returned with HTTPS
    });
    console.log(`Cloudinary config initialized for ${process.env.CLOUDINARY_NAME}`);
  } catch (error) {
    console.error("Error configuring Cloudinary:", error);
  }
}

module.exports = { CloudinaryConnect };
