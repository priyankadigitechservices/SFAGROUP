/**
 * SEED: February 2026 Monthly Collection
 * Run: node scripts/seed_feb_2026_collection.js
 *
 * Feb 2026 data — add beneficiary names / amounts as needed.
 */

const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User }       = require("../Models/userSchema");
const { Collection } = require("../Models/collectionSchema");
const { Division }   = require("../Models/divisionSchema");

// ─── Edit the values below as needed ──────────────────────────────────────────
const FEB_2026 = {
  month: "February",
  year: 2026,
  perMember: 10,            // ₹ contribution per member
  totalMembers: 3073,       // approx active members
  totalDistributed: 30000,  // total aid paid per beneficiary
  collectionType: "general",
  caseType: "standard_monthly",
  beneficiaries: [
    "Vikash Saini",         // ← replace / add names as required
  ],
};
// ──────────────────────────────────────────────────────────────────────────────

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅  Connected to MongoDB");

    const admin           = await User.findOne({ role: { $in: ["Master Admin", "HQ Admin", "Division Admin"] } });
    const defaultDivision = await Division.findOne({});

    if (!defaultDivision) throw new Error("No Division found in DB.");

    const collectionDate = new Date(`${FEB_2026.month} 1, ${FEB_2026.year}`);
    const endOfMonth     = new Date(`${FEB_2026.month} 28, ${FEB_2026.year}`);

    // Remove any existing Feb-2026 general collections to prevent duplicates
    const deleted = await Collection.deleteMany({
      collectionType: FEB_2026.collectionType,
      createdAt: { $gte: collectionDate, $lte: endOfMonth },
    });
    console.log(`🗑️   Removed ${deleted.deletedCount} existing Feb-2026 record(s)`);

    for (const name of FEB_2026.beneficiaries) {
      // Find existing user by name (case-insensitive prefix match)
      let beneficiary = await User.findOne({ name: new RegExp(`^${name}`, "i") });

      if (!beneficiary) {
        // Create a legacy profile if the user doesn't exist yet
        const dummySfaId = "SFA-LGC-" + Math.random().toString(36).substr(2, 5).toUpperCase();
        beneficiary = await User.create({
          name:             name.toUpperCase(),
          email:            `${name.toLowerCase().replace(/\s+/g, ".")}@legacy-sfa.com`,
          password:         "legacy_password_123",
          sfaId:            dummySfaId,
          role:             ["Member"],
          isActive:         false,
          membershipStatus: "approved",
          division:         defaultDivision._id,
          railway_zone:     defaultDivision.zone,
          hq:               admin?.hq || defaultDivision._id,
        });
        console.log(`[CREATE] Legacy profile: ${name} (${dummySfaId})`);
      } else {
        console.log(`[FOUND]  Existing user: ${beneficiary.name} (${beneficiary.sfaId})`);
      }

      await Collection.create({
        beneficiaryId:           beneficiary._id,
        division:                beneficiary.division || defaultDivision._id,
        collectionType:          FEB_2026.collectionType,
        caseType:                FEB_2026.caseType,
        amount:                  FEB_2026.totalDistributed,
        contributionPerMember:   FEB_2026.perMember,
        participatingMembersCount: FEB_2026.totalMembers,
        status:                  "completed",
        reason:                  `Monthly SFA Help - ${FEB_2026.month} ${FEB_2026.year}`,
        internalRemark:          `Auto-fed. Participants: ${FEB_2026.totalMembers}. Rate: ₹${FEB_2026.perMember}/member.`,
        initiatedBy:             admin ? admin._id : beneficiary._id,
        createdAt:               collectionDate,
        updatedAt:               collectionDate,
      });

      console.log(`[OK]  Seeded Feb 2026 collection for → ${name}  (₹${FEB_2026.perMember}/member, total ₹${FEB_2026.totalDistributed})`);
    }

    console.log("\n🎉  February 2026 seeding complete.");
    process.exit(0);
  } catch (err) {
    console.error("❌  Seed failed:", err.message);
    process.exit(1);
  }
};

run();
