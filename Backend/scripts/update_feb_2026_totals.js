/**
 * UPDATE: Fix Feb 2026 Collection totals from CSV actual data
 * CSV Summary: 3049 members × ₹510 = ₹15,54,531
 * Run: node scripts/update_feb_2026_totals.js
 */
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { Collection } = require("../Models/collectionSchema");
const { User }       = require("../Models/userSchema");

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅  Connected to MongoDB");

    const beneficiary = await User.findOne({ sfaId: /SFA4118$/i });
    if (!beneficiary) {
      console.error("❌  Beneficiary SFA4118 not found in DB");
      process.exit(1);
    }

    // Find the Feb 2026 collection
    const startDate = new Date(2026, 1, 1);   // Feb 1
    const endDate   = new Date(2026, 1, 28, 23, 59, 59);

    const col = await Collection.findOne({
      beneficiaryId: beneficiary._id,
      createdAt: { $gte: startDate, $lte: endDate }
    });

    if (!col) {
      console.log("⚠️   No Feb 2026 collection found - listing all for this beneficiary:");
      const all = await Collection.find({ beneficiaryId: beneficiary._id }).select("status createdAt amount");
      console.log(all);
      process.exit(1);
    }

    col.amount                  = 1554531;   // ₹15,54,531
    col.contributionPerMember   = 510;
    col.participatingMembersCount = 3049;
    col.status                  = "completed";
    col.reason                  = "Monthly SFA Help - February 2026 (Death Case)";
    col.internalRemark          = "CSV import: 3049 members × ₹510 = ₹15,54,531 collected.";

    await col.save();

    console.log("\n🎉  Feb 2026 Collection updated:");
    console.log("   Beneficiary :", beneficiary.name, `(${beneficiary.sfaId})`);
    console.log("   Total Amount: ₹" + col.amount.toLocaleString());
    console.log("   Members     :", col.participatingMembersCount);
    console.log("   Per Member  : ₹" + col.contributionPerMember);
    console.log("   Status      :", col.status);
    process.exit(0);

  } catch (err) {
    console.error("❌  Failed:", err.message);
    process.exit(1);
  }
};

run();
