const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User } = require("../Models/userSchema");
const { Collection } = require("../Models/collectionSchema");
const { Division } = require("../Models/divisionSchema");

/**
 * DATA FEED WITH AUDIT PARTICIPATION & NOMINEE
 */
const historicalData = [
  { 
    sfaId: "SFA0044", rawName: "Late Manish Kumar /LPG/ROK", 
    splits: [{ month: "August", year: 2023, fund: 638100, perMember: 500, count: 1270, nominee: "Smt. Priti Kumari (Wife)", remarks: "8 members - 1000 RS, One member - 1100 RS" }]
  },
  { 
    sfaId: "SFA3323", rawName: "Late Mohan Lal Meena /LPG/SSB", 
    splits: [
      { month: "January", year: 2024, fund: 603651, perMember: 500, count: 1204, nominee: "Smt. Abhilasha Meena (Wife)", remarks: "Initial collection start." },
      { month: "April", year: 2024, fund: 898300, perMember: 500, count: 1797, nominee: "Smt. Abhilasha Meena (Wife)", remarks: "3 members - 4000, 300, 301 RS." }
    ]
  },
  { 
    sfaId: "SFA1221", rawName: "Late Rajan Kumar/LPG/TKD", 
    splits: [
      { month: "May", year: 2024, fund: 13000, perMember: 500, count: 26, nominee: "Smt. Neeta Devi (Wife)", remarks: "Family not reachable earlier." },
      { month: "May", year: 2024, fund: 1065000, perMember: 500, count: 2130, nominee: "Smt. Neeta Devi (Wife)", remarks: "Major fund distribution." }
    ]
  },
  { 
    sfaId: "SFA4129", rawName: "Late Harphool Meena/LPG/DEE", 
    splits: [
      { month: "May", year: 2024, fund: 1065000, perMember: 500, count: 2130, nominee: "Smt. Laxmi Devi (Wife)", remarks: "Primary high volume collection." },
      { month: "June", year: 2024, fund: 15500, perMember: 500, count: 31, nominee: "Smt. Laxmi Devi (Wife)", remarks: "Reman fund transferred." }
    ]
  },
  { 
    sfaId: "SFA2008", rawName: "Late Aashish Kr Shrivastava/LPG/GZB", 
    splits: [
      { month: "January", year: 2025, fund: 1188000, perMember: 500, count: 2376, nominee: "Smt. Neetu Shrivastava (Wife)", remarks: "Primary high volume." },
      { month: "February", year: 2025, fund: 5000, perMember: 500, count: 10, nominee: "Smt. Neetu Shrivastava (Wife)", remarks: "Reman fund transferred." }
    ]
  },
  { 
    sfaId: "SFA2369", rawName: "Late Sooraj /Sr ALP/GZB", 
    splits: [
      { month: "September", year: 2025, fund: 1472200, perMember: 500, count: 2944, nominee: "Smt. Rekha Devi (Wife)", remarks: "Major collection." },
      { month: "October", year: 2025, fund: 500, perMember: 500, count: 1, nominee: "Smt. Rekha Devi (Wife)", remarks: "Extra 500 RS contribution." }
    ]
  },
  { 
    sfaId: "SFA4118", rawName: "Late Vikash Saini /WRB /Comercial Dept / Ex ALP / DEE", 
    splits: [
      { month: "February", year: 2026, fund: 1525100, perMember: 500, count: 3049, nominee: "Smt. Reenu Kataria (Wife)", remarks: "Primary high volume." },
      { month: "March", year: 2026, fund: 500, perMember: 500, count: 1, nominee: "Smt. Reenu Kataria (Wife)", remarks: "Extra 500 RS contribution." }
    ]
  },
];

const cleanName = (name) => name.replace(/^Late\s+/i, "").split("/")[0].trim();

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    const admin = await User.findOne({ role: { $in: ["Master Admin", "HQ Admin"] } });
    const defaultDivision = await Division.findOne({});

    for (const item of historicalData) {
      const cleanedName = cleanName(item.rawName);
      let legacyUser = await User.findOne({ sfaId: item.sfaId });
      
      if (!legacyUser) {
        legacyUser = await User.create({
          name: cleanedName, email: `${item.sfaId.toLowerCase()}@legacy-sfa.com`,
          password: "legacy_password_123", sfaId: item.sfaId, role: ["Member"], membershipStatus: "approved",
          division: defaultDivision._id, railway_zone: defaultDivision.zone, hq: admin?.hq || defaultDivision._id
        });
      }

      await Collection.deleteMany({ beneficiaryId: legacyUser._id, collectionType: "special" });

      for (const split of item.splits) {
         const collectionDate = new Date(`${split.month} 15, ${split.year}`);
         await Collection.create({
           beneficiaryId: legacyUser._id, division: legacyUser.division,
           collectionType: "special", caseType: "death", isGlobal: true, 
           amount: split.fund, contributionPerMember: split.perMember,
           status: "completed", reason: `Death Case: Late ${cleanedName}`,
           nomineeDetails: split.nominee, participatingMembersCount: split.count,
           internalRemark: split.remarks, initiatedBy: admin?._id || legacyUser._id,
           createdAt: collectionDate, updatedAt: collectionDate
         });
         console.log(`[OK] ${cleanedName}: ${split.month} ${split.year} | Parts: ${split.count} | Nom: ${split.nominee}`);
      }
    }
    process.exit(0);
  } catch (err) {
    process.exit(1);
  }
};
run();
