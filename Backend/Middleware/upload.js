const multer = require("multer");

const storage = multer.memoryStorage(); // Files in memory; good for uploading to Cloudinary
const upload = multer({ storage });

module.exports = {upload};