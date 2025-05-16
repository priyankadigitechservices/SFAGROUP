const streamifier = require("streamifier");
const cloudinary = require("cloudinary").v2;

const uploadToCloudinary = (fileBuffer) => {
  // console.log(fileBuffer);
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "sfa-form-images", // Specify the folder name here
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    // Create a readable stream from the file buffer and pipe it to Cloudinary
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

module.exports = {uploadToCloudinary};
