const { User } = require("../Models/userSchema");
const { SFADetails } = require("../Models/sfaSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { Form } = require("../Models/Forms");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");

const showProfile = async (req, res, next) => {
  console.log("show profile called");
  const user = req.user;
  console.log(user);
  if (user.role === "Member" || "Lobby Admin") {
    let userData = await User.findById(user.id).lean(); // .lean() used to return a plain JS object

    if (userData?.refreshToken) {
      delete userData.refreshToken;
      delete userData.password;
    }

    if (userData) {
      console.log("user id", userData._id);
      let data = await Form.findOne({ userId: userData._id }).lean();
      console.log(data);
      userData.sfaDetails = data;
    }

    return res.json({
      success: "data fetched successfully",
      data: userData,
    });
  }
};

const sfaForm = async (req, res, next) => {
  const uploadPromises = [];
  const {
    pfNumber,
    hrmsId,
    cmsId,
    dateOfBirth,
    fatherName,
    bloodGroup,
    nominees,
  } = req.body;

  // Access files from req.files
  const passportPhoto = req.files.passportPhoto?.[0];
  const hrmsScreenshot = req.files.hrmsScreenshot?.[0];
  const chalakDalScreenshot = req.files.chalakDalScreenshot?.[0];

  console.log(pfNumber, hrmsId, cmsId, fatherName, bloodGroup, nominees);
  // console.log(passportPhoto)

  if (passportPhoto) {
    console.log("object");
    uploadPromises.push(uploadToCloudinary(passportPhoto.buffer));
  }
  // Upload HRMS screenshot if it exists


  if (hrmsScreenshot) {
    console.log("object");

    uploadPromises.push(uploadToCloudinary(hrmsScreenshot.buffer));
  }

  // Upload Chalak Dal screenshot if it exists
  if (chalakDalScreenshot) {
    uploadPromises.push(uploadToCloudinary(chalakDalScreenshot.buffer));
  }

  // Wait for all file uploads to complete
  console.log(uploadPromises);
  const uploadedImages = await Promise.all(uploadPromises);

  // Extract the secure URLs from Cloudinary's response
  const imageUrls = uploadedImages.map(
    (uploadResult) => uploadResult.secure_url
  );

  console.log("Uploaded Image URLs:", imageUrls);

  // Parse nominees (since it may come as a JSON string from form-data)
  const parsedNominees =
    typeof nominees === "string" ? JSON.parse(nominees) : nominees;
  console.log(typeof nominees, parsedNominees);
  // Save to MongoDB
  console.log(req.user.id);
  const newSFA = new Form({
    userId: req.user.id,
    formId: FormReferenceNumberGenerator("SFA"), // Assuming you have user auth middleware
    formData: {
      fatherName,
      pfNumber,
      hrmsId,
      cmsId,
      bloodGroup,
      passportPhoto: imageUrls[0],
      hrmsScreenshot: imageUrls[1],
      chalakDalScreenshot: imageUrls[2],
      nominees: parsedNominees,
    },
  });
  console.log(newSFA);
  await newSFA.save();

  res.status(201).json({
    success: true,
    message: "SFA Form submitted successfully",
    data: newSFA,
  });
};

const getMyApplications = async(req,res,next)=>{
 try {
    const userId = req.user.id; // From token (verifyAccessToken middleware)
    const applications = await Form.find({ userId })
      .select("formId formStatus createdAt updatedAt") // only required fields
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Error fetching applications:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching applications.",
    });
  }
}

module.exports = { showProfile, sfaForm, getMyApplications };
