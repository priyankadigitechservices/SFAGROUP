const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User } = require("../Models/userSchema");
const { Division } = require("../Models/divisionSchema");
const FinancialHelpRequest = require("../Models/financialRequestSchema");

const seedDemoRequests = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB for seeding...");

    // Find the demo admin "Raushan" to use as a committee member
    const admin = await User.findOne({ name: /Raushan/i });
    if (!admin) {
        console.error("Admin 'Raushan' not found!");
        process.exit(1);
    }
    const raushanId = admin._id;
    const divisionId = admin.division;
    console.log(`Using Raushan ID: ${raushanId} for Committee Assignments`);

    // Find more members in this division
    const members = await User.find({ division: divisionId, role: "Member" }).limit(20);
    
    // Find some other random admin to be the 2nd committee member
    const otherAdmin = await User.findOne({ _id: { $ne: raushanId }, role: /Admin/i }) || admin;

    const caseTypes = ['sick', 'removal', 'death', 'spad', 'dismissed'];
    const descriptions = {
      sick: "Major heart surgery required at Railway Hospital.",
      removal: "Removal from service after disciplinary inquiry.",
      death: "Died while on duty due to cardiac arrest.",
      spad: "Signal Passing At Danger case under review.",
      dismissed: "Dismissed from service on technical grounds."
    };

    const requestsToCreate = [];

    // Delete existing demo requests to avoid noise
    await FinancialHelpRequest.deleteMany({ 
      briefDescription: /Demo Case/ 
    });
    console.log("Deleted old demo requests.");

    // Create 4 of each type (2 pending, 2 approved)
    for (const caseType of caseTypes) {
      for (let i = 0; i < 4; i++) {
        const memberIdx = (requestsToCreate.length) % members.length;
        const member = members[memberIdx];
        const isApproved = i >= 2;
        
        const request = {
          memberId: member._id,
          memberName: member.name,
          memberCMSID: "CMS" + Math.floor(100000 + Math.random() * 900000),
          requestMonth: "3",
          requestYear: "2026",
          briefDescription: `${descriptions[caseType]} (Demo Case #${i + 1} - ${isApproved ? 'Approved' : 'Pending'})`,
          caseType: caseType,
          verifiedStrategy: caseType === 'spad' || caseType === 'death' ? 'special' : 'general',
          verifiedScope: caseType === 'spad' ? 'global' : 'local',
          paySlipFile: "https://res.cloudinary.com/demo/image/upload/sample.pdf",
          declarationAccepted: true,
          currentStatus: isApproved ? "committee_approved" : "in_committee_review",
          submittedAt: new Date(Date.now() - (i * 86400000)),
          lastUpdatedAt: new Date(),
          committeeReviews: [
            {
              committeeMemberId: raushanId,
              memberName: "Raushan Kumar Jha (Demo Member)",
              memberDesignation: "Committee Member",
              decision: isApproved ? "approved" : "pending",
              finalComment: isApproved ? "Verified and recommended." : "",
              isLocked: isApproved
            },
            {
              committeeMemberId: otherAdmin._id,
              memberName: otherAdmin.name,
              memberDesignation: "Co-Reviewer",
              decision: isApproved ? "approved" : "pending",
              finalComment: isApproved ? "Approved by second member." : "",
              isLocked: isApproved
            }
          ]
        };

        if (isApproved) {
            request.committeeReviewSummary = {
              totalMembers: 2,
              approvedCount: 2,
              rejectedCount: 0,
              pendingCount: 0,
              allApproved: true,
              anyRejected: false,
              reviewCompletedAt: new Date()
            };
        } else {
            request.committeeReviewSummary = {
                totalMembers: 2,
                approvedCount: 0,
                rejectedCount: 0,
                pendingCount: 2,
                allApproved: false,
                anyRejected: false
            };
        }

        requestsToCreate.push(request);
      }
    }

    const created = await FinancialHelpRequest.insertMany(requestsToCreate);
    console.log(`Successfully seeded ${created.length} aid requests for Raushan to review.`);

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedDemoRequests();
