const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

// Models
const { User } = require("../Models/userSchema");
const { Collection } = require("../Models/collectionSchema");
const { Division } = require("../Models/divisionSchema");

/**
 * DATA FEED FROM SCREENSHOT (NORMAL MONTHLY COLLECTIONS)
 * Columns: Month, Type, Per Member Contr, Total Members, Total Collected, Dispatched Fund, Beneficiaries
 */
const historicalNormalData = [
  { month: "February", year: 2023, perMember: 40, totalMembers: 1183, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 23660 },
  { month: "March", year: 2023, perMember: 35, totalMembers: 1214, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "April", year: 2023, perMember: 50, totalMembers: 1284, beneficiaries: ["Vikash Saini"], totalDistributed: 20000 },
  { month: "May", year: 2023, perMember: 30, totalMembers: 1300, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "June", year: 2023, perMember: 30, totalMembers: 1335, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "July", year: 2023, perMember: 30, totalMembers: 1335, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "August", year: 2023, perMember: 30, totalMembers: 1458, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "September", year: 2023, perMember: 25, totalMembers: 1487, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "October", year: 2023, perMember: 25, totalMembers: 1487, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "November", year: 2023, perMember: 30, totalMembers: 1500, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar"], totalDistributed: 20000 },
  { month: "December", year: 2023, perMember: 40, totalMembers: 1493, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar", "Babulal Meena"], totalDistributed: 20000 },
  { month: "January", year: 2024, perMember: 35, totalMembers: 1810, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar", "Babulal Meena"], totalDistributed: 20000 },
  { month: "February", year: 2024, perMember: 30, totalMembers: 1855, beneficiaries: ["Rajan Kumar", "Ashutosh Kumar", "Babulal Meena"], totalDistributed: 20000 },
  { month: "March", year: 2024, perMember: 30, totalMembers: 1844, beneficiaries: ["Ashutosh Kumar", "Ram Prasad Meena"], totalDistributed: 20000 },
  { month: "April", year: 2024, perMember: 25, totalMembers: 1797, beneficiaries: ["Ashutosh Kumar", "Ram Prasad Meena", "Vinay Prakash"], totalDistributed: 20000 },
  { month: "May", year: 2024, perMember: 10, totalMembers: 2130, beneficiaries: ["Vinay Prakash"], totalDistributed: 25000 },
  { month: "June", year: 2024, perMember: 10, totalMembers: 2143, beneficiaries: ["Vinay Prakash"], totalDistributed: 25000 },
  // July-Nov 2024 marked "No" in screenshot
  { month: "December", year: 2024, perMember: 15, totalMembers: 2285, beneficiaries: ["Ramkesh Meena"], totalDistributed: 25000 },
  { month: "January", year: 2025, perMember: 10, totalMembers: 2373, beneficiaries: ["Ramkesh Meena"], totalDistributed: 25000 },
  { month: "February", year: 2025, perMember: 10, totalMembers: 2366, beneficiaries: ["Ramkesh Meena"], totalDistributed: 25000 },
  { month: "March", year: 2025, perMember: 10, totalMembers: 2383, beneficiaries: ["Ramkesh Meena", "Mukesh kumar Tomar"], totalDistributed: 25000 },
  { month: "April", year: 2025, perMember: 30, totalMembers: 2378, beneficiaries: ["Mukesh kumar Tomar", "Rishikesh Kumar", "Ramkesh Meena"], totalDistributed: 25000 },
  { month: "May", year: 2025, perMember: 20, totalMembers: 2758, beneficiaries: ["Rishikesh Kumar", "Ramkesh Meena"], totalDistributed: 25000 },
  { month: "June", year: 2025, perMember: 40, totalMembers: 2737, beneficiaries: ["Rishikesh Kumar", "Ramkesh Meena", "Manish Kumar Sharma", "Ranjeet Kumar"], totalDistributed: 25000 },
  { month: "July", year: 2025, perMember: 25, totalMembers: 2752, beneficiaries: ["Ramkesh Meena", "Manish Kumar Sharma", "Ranjeet Kumar"], totalDistributed: 25000 },
  { month: "August", year: 2025, perMember: 15, totalMembers: 2742, beneficiaries: ["Ramkesh Meena", "Ranjeet Kumar"], totalDistributed: 25000 },
  // Sep 2025 marked "No"
  { month: "October", year: 2025, perMember: 10, totalMembers: 2919, beneficiaries: ["Vikash Saini", "Shailesh Kumar"], totalDistributed: 25000 },
  { month: "November", year: 2025, perMember: 15, totalMembers: 2928, beneficiaries: ["Shailesh Kumar"], totalDistributed: 25000 },
  { month: "December", year: 2025, perMember: 20, totalMembers: 2925, beneficiaries: ["Vikash Saini", "Anuj Kumar"], totalDistributed: 25000 },
  { month: "January", year: 2026, perMember: 10, totalMembers: 3048, beneficiaries: ["Vikash Saini"], totalDistributed: 30000 },
];

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB...");

    // Find HQ Admin or Master Admin as initiator
    const admin = await User.findOne({ role: { $in: ["Master Admin", "HQ Admin"] } });
    const defaultDivision = await Division.findOne({});

    if (!defaultDivision) {
      throw new Error("No Division found.");
    }

    for (const item of historicalNormalData) {
      const collectionDate = new Date(`${item.month} 1, ${item.year}`);

      // Clear existing records for this month to avoid duplicates during re-feeding
      await Collection.deleteMany({
        collectionType: "general",
        createdAt: {
          $gte: new Date(`${item.month} 1, ${item.year}`),
          $lte: new Date(`${item.month} 28, ${item.year}`)
        }
      });

      for (const name of item.beneficiaries) {
        // Find or create legacy profile
        let legacyUser = await User.findOne({ name: new RegExp(`^${name}`, "i") });
        if (!legacyUser) {
           const dummySfaId = "SFA-LGC-" + Math.random().toString(36).substr(2, 5).toUpperCase();
           legacyUser = await User.create({
             name: name.toUpperCase(),
             email: `${name.toLowerCase().replace(/\s+/g, ".")}@legacy-sfa.com`,
             password: "legacy_password_123",
             sfaId: dummySfaId,
             role: ["Member"],
             isActive: false, 
             membershipStatus: "approved",
             division: defaultDivision._id,
             railway_zone: defaultDivision.zone,
             hq: admin?.hq || defaultDivision._id
           });
           console.log(`[CREATE] Legacy profile: ${name}`);
        }

        // Create Monthly Collection Entry
        await Collection.create({
          beneficiaryId: legacyUser._id,
          division: legacyUser.division,
          collectionType: "general",
          caseType: "standard_monthly",
          amount: item.totalDistributed,
          contributionPerMember: item.perMember,
          status: "completed",
          reason: `Monthly SFA Help - ${item.month} ${item.year}`,
          internalRemark: `Auto-fed from audit screenshot. Total participants: ${item.totalMembers}. Rate: ₹${item.perMember}.`,
          initiatedBy: admin ? admin._id : legacyUser._id,
          createdAt: collectionDate,
          updatedAt: collectionDate
        });
        
        console.log(`[OK] Fed ${item.month} ${item.year} for ${name} (Rate: ₹${item.perMember})`);
      }
    }

    console.log("\nHistorical Monthly data re-feeding finished.");
    process.exit(0);
  } catch (err) {
    console.error("Import failed:", err.message);
    process.exit(1);
  }
};

run();
