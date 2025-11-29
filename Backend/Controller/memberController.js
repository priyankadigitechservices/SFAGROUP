const { User } = require("../Models/userSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { Payment } = require("../Models/paymentSchema");
const { Form } = require("../Models/Forms");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");
require("dotenv").config();
const { generateInvoiceNumber } = require("../utils/generateInvoice");

const { Zone } = require("../Models/zoneSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { designation } = require("../Models/designationSchema");
const { Collection } = require("../Models/collectionSchema");

const allowedWorkingStatus = ["working","railway sick","private sick","absent"]

const getProfile = async (req, res) => {
  try {
    const user = req.user;

    let userData = await User.findById(user.id).lean();
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // -------------------------
    // 🔹 Attach zone name
    // -------------------------
    const zone = await Zone.findById(userData.railway_zone).lean();
    userData.railway_zone = zone ? zone.name : null;

    // -------------------------
    // 🔹 Attach designation
    // -------------------------
    const userDesignation = await designation
      .findById(userData.designation)
      .lean();
    userData.designation = userDesignation ? userDesignation.name : null;

    // -------------------------
    // 🔹 Attach HQ name
    // -------------------------
    const hq = await HQ.findById(userData.hq).lean();
    userData.hq = hq ? hq.name : null;

    // -------------------------
    // 🔹 Attach Division object
    // -------------------------
    const division = await Division.findById(userData.division).lean();
    userData.division = division ? division : null;

    // -------------------------
    // Bring CMSID from ACTIVE Form only
    // -------------------------
    const activeForm = await Form.findOne({
      userId: user.id,
      isActive: true,
    }).lean();

    userData.cmsId = activeForm ? activeForm.formData.cmsId : null;
    userData.joiningDate = activeForm? activeForm.joiningDate : null;

    // -------------------------
    // 🔐 Remove sensitive fields
    // -------------------------
    delete userData.refreshToken;
    delete userData.password;

    return res.json({
      success: true,
      data: userData,
    });

  } catch (error) {
    console.error("Error in getProfile:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching profile",
    });
  }
};


const sfaFormSubmission = async (req, res, next) => {
  try {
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
      currentStatus,
    } = req.body;

    if (!allowedWorkingStatus.includes(currentStatus.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Invalid Working Status!",
      });
    }

    // Access files from req.files
    const passportPhoto = req.files?.passportPhoto?.[0];
    const hrmsScreenshot = req.files?.hrmsScreenshot?.[0];
    const chalakDalScreenshot = req.files?.chalakDalScreenshot?.[0];

    // Uploading to Cloudinary if file exists (or use defaults)
    if (passportPhoto) {
      uploadPromises.push(uploadToCloudinary(passportPhoto.buffer));
    } else {
      uploadPromises.push(Promise.resolve({ secure_url: "no-pic-available" }));
    }

    if (hrmsScreenshot) {
      uploadPromises.push(uploadToCloudinary(hrmsScreenshot.buffer));
    } else {
      uploadPromises.push(
        Promise.resolve({ secure_url: "no-hrms-screenshot" })
      );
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

    // Before saving a new form, mark any existing active forms for this
    // user as inactive. This allows users to "update" their SFA details by
    // submitting a new form which becomes the active one.
    try {
      await Form.updateMany(
        { userId: req.user.id, isActive: true },
        { isActive: false }
      );
    } catch (e) {
      console.warn("Failed to mark existing SFA forms inactive:", e.message);
    }

    // Save to MongoDB (new form will be active by default)
    const newSFA = new Form({
      userId: req.user.id,
      formId: FormReferenceNumberGenerator("SFA"),
      formStatus: "pending",
      isActive: true,
      formName,
      workingStatus:currentStatus.trim().toLowerCase(),
      joiningDate: new Date().toISOString(),
      formData: {
        fatherName,
        pfNumber,
        hrmsId,
        cmsId,
        bloodGroup,
        dateOfBirth,
        passportPhoto: imageUrls[0],
        hrmsScreenshot: imageUrls[1],
        chalakDalScreenshot: imageUrls[2],
        nominees: parsedNominees,
        currentStage: "HQ",
      },
    });

    await newSFA.save();

    return res.status(201).json({
      success: true,
      message: "SFA Form submitted successfully",
      data: newSFA,
    });
  } catch (error) {
    console.error("Error in sfaFormSubmission:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error while submitting SFA form.",
    });
  }
};
const isSFAMember = async (req, res) => {
  try {
    const userId = req.user.id;
    // Find only active SFA form
    const sfaDetails = await Form.findOne({ userId, isActive: true });

    if (!sfaDetails) {
      return res.status(200).json({
        success: false,
        message:
          "You are not an SFA member. Please submit the SFA application form.",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User is an active SFA member.",
      data: sfaDetails,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server error while verifying SFA membership.",
    });
  }
};


const getSfaDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const SFADetails = await Form.find({ userId }).sort({ createdAt: -1 });
    return res
      .status(200)
      .json({ success: true, SFADetails: SFADetails[0] || null });
  } catch (error) {
    console.error("Error fetching SFA Details:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching SFA Details.",
    });
  }
};

// const Payment = require("../Models/paymentSchema");
const paymentHistory = async (req, res, next) => {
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
  try {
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

const withdrawApplication = async (req, res) => {
  try {
    const { formId } = req.params;
    const { withdrawalNote } = req.body;

    // Find Form
    const form = await Form.findOne({ formId });

    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    // Update basic withdrawal fields
    form.isWithdrawn = true;
    form.withdrawalNote = withdrawalNote || "User requested withdrawal";
    form.formStatus = "withdrawn";
    form.updatedAt = new Date();
    form.isActive = false;
    form.currentStage = "Withdrawn";

    // Update pending approvals
    const admins = ["hqAdmin", "divisionAdmin", "zoneAdmin"];

    admins.forEach((admin) => {
      if (form.approvalFlow[admin].status === "pending") {
        form.approvalFlow[admin].note = "Withdrawn by user";
        form.approvalFlow[admin].reviewedAt = new Date();
      }
    });

    await form.save();

    res.json({
      message: "Form withdrawn successfully",
      form,
    });

  } catch (error) {
    console.error("Error withdrawing form:", error);
    res.status(500).json({ message: "Failed to withdraw form" });
  }
};
// Get list of members for whom collection has been initiated (for Division Admin)
// Get list of members for whom collection has been initiated (for Division Admin)
const getMembersWithCollectionInitiated = async (req, res) => {
  try {
    const divisionId = req.user.division; // Division Admin’s division

    // Find all ACTIVE collections for THIS division
    const collections = await Collection.find({
      division: divisionId,
      status: "active",
    })
      .populate({
        path: "beneficiaryId",
        select:
          "name email Avatar hrmsId cmsId sfaId designation", // ⬅️ HERE
        populate: {
          path: "designation", // only if designation is ObjectId ref
          select: "name code",
        },
      })
      .populate({
        path: "initiatedBy",
        select: "name",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      collections,
    });
  } catch (error) {
    console.error("Error fetching members with initiated collections:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching data.",
    });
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
  withdrawApplication,
  isSFAMember,
  getMembersWithCollectionInitiated,
};
