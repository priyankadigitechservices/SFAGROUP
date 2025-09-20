const { User } = require("../Models/userSchema");
const { SFADetails } = require("../Models/sfaSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { Payment } = require("../Models/paymentSchema");
const { Form } = require("../Models/Forms");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");
require("dotenv").config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { generateInvoiceNumber } = require("../utils/generateInvoice");
const { Zone } = require("../Models/zoneSchema");
const { Lobby } = require("../Models/lobbySchema");
const { Division } = require("../Models/divisionSchema");

const getProfile = async (req, res, next) => {
  console.log("show profile called");
  const user = req.user;
  let userData = await User.findById(user.id).lean(); // .lean() used to return a plain JS object
  if (userData) {
    const railway_zone = await Zone.findById(userData.railway_zone).lean();
    userData.railway_zone = railway_zone ? railway_zone.name : null;
    const lobby = await Lobby.findById(userData.lobby).lean();
    userData.lobby = lobby ? lobby.name : null;
    const division = await Division.findById(userData.division).lean();
    userData.division = division ? division.name : null;
  }

  if (userData?.refreshToken) {
    delete userData.refreshToken;
    delete userData.password;
  }
  console.log(userData);
  return res.json({
    success: "data fetched successfully",
    data: userData,
  });
};

const sfaFormSubmission = async (req, res, next) => {
  const uploadPromises = [];
  const {
    pfNumber = "Not defined",
    hrmsId = "Not defined",
    cmsId = "Not defined",
    dateOfBirth = "Not defined",
    formName = "No Name Provided",
    fatherName = "Not defined",
    bloodGroup = "Not defined",
    nominees,
  } = req.body;

  // Access files from req.files
  const passportPhoto = req.files.passportPhoto?.[0];
  const hrmsScreenshot = req.files.hrmsScreenshot?.[0];
  const chalakDalScreenshot = req.files.chalakDalScreenshot?.[0];

  // Uploading to Cloudinary if file exists
  if (passportPhoto) {
    uploadPromises.push(uploadToCloudinary(passportPhoto.buffer));
  } else {
    uploadPromises.push(Promise.resolve({ secure_url: "no-pic-available" }));
  }

  if (hrmsScreenshot) {
    uploadPromises.push(uploadToCloudinary(hrmsScreenshot.buffer));
  } else {
    uploadPromises.push(Promise.resolve({ secure_url: "no-hrms-screenshot" }));
  }

  if (chalakDalScreenshot) {
    uploadPromises.push(uploadToCloudinary(chalakDalScreenshot.buffer));
  } else {
    uploadPromises.push(
      Promise.resolve({ secure_url: "no-chalakdal-screenshot" })
    );
  }

  // Wait for all uploads (or default values) to resolve
  const uploadedImages = await Promise.all(uploadPromises);
  const imageUrls = uploadedImages.map((file) => file.secure_url);

  // Parse nominees from JSON string if needed
  const parsedNominees =
    typeof nominees === "string" ? JSON.parse(nominees) : nominees || [];

  // Save to MongoDB
  const newSFA = new Form({
    userId: req.user.id,
    formId: FormReferenceNumberGenerator("SFA"),
    formStatus: "pending",
    formName,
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
      currentStage: "Lobby",
    },
  });

  await newSFA.save();

  res.status(201).json({
    success: true,
    message: "SFA Form submitted successfully",
    data: newSFA,
  });
};

const getSfaDetails = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const SFADetails = await Form.find({ userId }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      SFADetails: SFADetails[0],
    });
  } catch (error) {
    console.error("Error fetching SFA Details:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching SFA Details.",
    });
  }
};

const isSFAMember = async (req, res) => {
  try {
    const userId = req.user.id; // ✅ assuming req.user is set by your auth middleware
    console.log(userId);
    const sfaDetails = await Form.findOne({ userId });

    if (!sfaDetails) {
      return res.status(200).json({
        success: false,
        message:
          "You are not an SFA member. Please submit the SFA application form.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User is an SFA member.",
      data: sfaDetails, // optional: return details if frontend needs it
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server error while verifying SFA membership.",
    });
  }
};

// const Payment = require("../Models/paymentSchema");
const paymentHistory = async (req, res, next) => {
  console.log("📡 Payment API called");

  try {
    const userId = req.user.id; // From auth middleware

    const payments = await Payment.find({ user: userId })
      .populate({
        path: "beneficiaries",
        select: "name", // Only fetch the beneficiary's name
      })
      .populate({
        path: "collectedBy",
        select: "name", // Only fetch the collector's name
      })
      .select(
        "amount modeOfPay dateOfPay collectionMonth collectionYear remark collectionType beneficiaries collectedBy"
      )
      .sort({ dateOfPay: -1 }); // Newest first
    console.log(payments);
    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("❌ Error fetching payments:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching payments.",
    });
  }
};

const allForms = async (req, res, next) => {
  try {
    const userId = req.user.id; // From token (verifyAccessToken middleware)
    const forms = await Form.find({ userId })
      .select("formId formName formStatus currentStage  createdAt updatedAt") // only required fields
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      forms,
    });
  } catch (error) {
    console.error("Error fetching forms:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching forms.",
    });
  }
};

const formDetails = async (req, res) => {
  console.log("form details api called");
  try {
    // console.log(req.user.id);
    const form = await Form.findOne({
      formId: req.params.formId,
      // userId: (req.user.id),
    });

    if (!form) {
      return res
        .status(404)
        .json({ message: "Form not found", success: false });
    }
    res.json(form);
  } catch (error) {
    console.error("Error fetching form:", error);
    res.status(500).json({ message: "Failed to fetch form" });
  }
};
const updateRejectionNote = async (req, res) => {
  console.log("update rejection note api called");
  try {
    const { formId } = req.params;
    const { rejectionNote } = req.body;

    // Find the form by formId and update the rejection note
    const updatedForm = await Form.findOneAndUpdate(
      { formId },
      { rejectionNote },
      { new: true }
    );

    if (!updatedForm) {
      return res.status(404).json({ message: "Form not found" });
    }

    res.json({
      message: "Rejection note updated successfully",
      form: updatedForm,
    });
  } catch (error) {
    console.error("Error updating rejection note:", error);
    res.status(500).json({ message: "Failed to update rejection note" });
  }
};

module.exports = {
  getProfile,
  sfaFormSubmission,
  getSfaDetails,
  paymentHistory,
  allForms,
  formDetails,
  updateRejectionNote,
  isSFAMember,
};
