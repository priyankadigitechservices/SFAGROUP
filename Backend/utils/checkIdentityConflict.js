const mongoose = require("mongoose");
const {Form} = require("../Models/Forms");
const {User} = require("../Models/userSchema");

/**
 * Checks identity conflict against:
 * 1. Approved forms
 * 2. Latest form of SFA-ID-issued members
 */
const checkIdentityConflict = async ({
  session,
  currentUserId,
  currentFormId = null,
  hrmsId,
  cmsId,
  pfNumber,
}) => {
  /* ===============================
     CASE 1: APPROVED FORMS
  =============================== */
console.log("Approved check")
  const approvedQuery = {
    userId: { $ne: currentUserId },
    formStatus: { $in: ["approved", "pending"] }, 
    $or: [],
  };

  if (currentFormId) {
    approvedQuery._id = { $ne: currentFormId };
  }

  if (hrmsId) approvedQuery.$or.push({ "formData.hrmsId": hrmsId });
  if (cmsId) approvedQuery.$or.push({ "formData.cmsId": cmsId });
  if (pfNumber) approvedQuery.$or.push({ "formData.pfNumber": pfNumber });

  if (approvedQuery.$or.length > 0) {
    const approvedConflict = await Form.findOne(
      approvedQuery,
      null,
      { session }
    ).select("_id userId formId formData.hrmsId formData.cmsId formData.pfNumber");

    if (approvedConflict) {
      console.log("❌ APPROVED FORM CONFLICT FOUND:");
      console.log("   Conflicting Form ID:", approvedConflict.formId || approvedConflict._id);
      console.log("   Conflicting User ID:", approvedConflict.userId);
      console.log("   Conflicting HRMS:", approvedConflict.formData?.hrmsId);
      console.log("   Conflicting CMS:", approvedConflict.formData?.cmsId);
      console.log("   Conflicting PF:", approvedConflict.formData?.pfNumber);
      return true;
    }
  }
console.log("Approved check")

  /* ===============================
     CASE 2: SFA-ID ISSUED MEMBERS
  =============================== */
console.log("SFA_id check")
  const issuedUsers = await User.find(
    {
      _id: { $ne: currentUserId },
      sfaId: { $exists: true, $ne: null },
    },
    { _id: 1 }
  ).session(session);
  if (!issuedUsers.length) return false;
  console.log("issuedUsers",issuedUsers.length);

  const issuedUserIds = issuedUsers.map(u => u._id);

  const latestForms = await Form.aggregate([
    { $match: { userId: { $in: issuedUserIds } } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$userId",
        latestForm: { $first: "$$ROOT" },
      },
    },
  ]).session(session);

  const conflict = latestForms.find(({ latestForm }) => {
    const fd = latestForm.formData || {};

    return (
      (hrmsId && fd.hrmsId === hrmsId) ||
      (cmsId && fd.cmsId === cmsId) ||
      (pfNumber && fd.pfNumber === pfNumber)
    );
  });

  console.log(conflict);
console.log(Boolean(conflict));
  return Boolean(conflict);
};

module.exports = checkIdentityConflict;
