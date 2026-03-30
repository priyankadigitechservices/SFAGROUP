const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User } = require("../Models/userSchema");
const { Collection } = require("../Models/collectionSchema");
const { Division } = require("../Models/divisionSchema");
const { MemberContribution } = require("../Models/memberContributionSchema");

/**
 * INSTITUTIONAL AUDIT IMPORTER
 * v3.2 - High Fidelity (Adaptive SFA ID Matching)
 */
const CSV_PATH = "C:\\Users\\priya\\OneDrive\\Desktop\\sfa collection data\\ALL LOBBY COLLECTION RAW DATA FEB 2026.csv";
const TARGET_MONTH = "February";
const TARGET_YEAR = 2026;

const BATCH_METADATA = {
  beneficiarySfaId: "SFA4118", // Vikash Saini
  perMemberRate: 500,
  caseType: "death",
  isSpecial: true
};

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB for Audit Ingestion...");

    const defaultDivision = await Division.findOne({});
    const beneficiary = await User.findOne({ sfaId: new RegExp(BATCH_METADATA.beneficiarySfaId + "$", "i") });

    if (!beneficiary) throw new Error("Beneficiary member not found in DB.");

    // Define Date Range for Filter
    const startDate = new Date(TARGET_YEAR, 1, 1); // Feb 1
    const endDate = new Date(TARGET_YEAR, 1, 28, 23, 59, 59); // Feb 28

    let collection = await Collection.findOne({
      beneficiaryId: beneficiary._id,
      collectionType: BATCH_METADATA.isSpecial ? "special" : "general",
      createdAt: { $gte: startDate, $lte: endDate }
    });

    if (!collection) {
      console.log(`Creating new collection header for ${TARGET_MONTH} ${TARGET_YEAR}...`);
      const collectionDate = new Date(`${TARGET_MONTH} 15, ${TARGET_YEAR}`);
      collection = await Collection.create({
        beneficiaryId: beneficiary._id,
        division: beneficiary.division || defaultDivision._id,
        collectionType: BATCH_METADATA.isSpecial ? "special" : "general",
        caseType: BATCH_METADATA.caseType,
        isGlobal: true,
        amount: 0, 
        contributionPerMember: BATCH_METADATA.perMemberRate,
        status: "completed",
        reason: `Institutional Collection: ${TARGET_MONTH} ${TARGET_YEAR}`,
        initiatedBy: beneficiary._id,
        createdAt: collectionDate,
        updatedAt: collectionDate
      });
    }

    // Clear existing contributions
    await MemberContribution.deleteMany({ collectionId: collection._id });

    const rawRows = [];
    fs.createReadStream(CSV_PATH)
      .pipe(csv({ skipLines: 3 })) 
      .on("data", (data) => rawRows.push(data))
      .on("end", async () => {
        console.log(`CSV Loaded: ${rawRows.length} rows. Mapping members using adaptive matching...`);

        // Get all members and map them by trailing SFA digits
        const users = await User.find({}).select("_id sfaId name");
        const userMap = new Map();
        
        users.forEach(u => {
          if (!u.sfaId) return;
          // Extract the number part (e.g., from 'SFA0110003424' get '3424')
          const numericPart = u.sfaId.replace(/[^0-9]/g, "").replace(/^0+/, "");
          if (numericPart) userMap.set(numericPart, u);
        });

        let totalCollected = 0;
        let memberCount = 0;
        let missingCount = 0;
        const contributionEntries = [];

        for (const row of rawRows) {
          const rawSfaId = row["SFA ID"]?.trim();
          if (!rawSfaId) continue;

          // Clean CSV SFA ID (e.g., from 'SFA 2062' get '2062')
          const cleanedNumeric = rawSfaId.replace(/[^0-9]/g, "").replace(/^0+/, "");
          const amountStr = row["AMOUNT"]?.replace(/[^0-9.]/g, "");
          const amount = parseFloat(amountStr);

          if (isNaN(amount) || amount === 0) continue;

          const member = userMap.get(cleanedNumeric);
          if (member) {
            contributionEntries.push({
              collectionId: collection._id,
              memberId: member._id,
              amountPaid: amount,
              paymentStatus: "paid",
              transactionId: `AUDIT-IMPORT-${TARGET_MONTH}-${TARGET_YEAR}-${member.sfaId}`,
              paidAt: collection.createdAt
            });
            totalCollected += amount;
            memberCount++;
          } else {
            missingCount++;
          }
        }

        if (contributionEntries.length > 0) {
            console.log(`Inserting ${contributionEntries.length} audit records...`);
            const BATCH_SIZE = 1000;
            for (let i = 0; i < contributionEntries.length; i += BATCH_SIZE) {
                const batch = contributionEntries.slice(i, i + BATCH_SIZE);
                await MemberContribution.insertMany(batch);
                console.log(`[OK] Progress: ${Math.min(i + BATCH_SIZE, contributionEntries.length)} / ${contributionEntries.length}`);
            }
        }

        collection.amount = totalCollected;
        collection.participatingMembersCount = memberCount;
        await collection.save();

        console.log("\n[SUCCESS] Adaptive Audit Sync Finished.");
        console.log(`Member Records Linked: ${memberCount}`);
        console.log(`Mismatched/Not in DB: ${missingCount}`);
        console.log(`Final Fund Total: ₹${totalCollected.toLocaleString()}`);
        
        process.exit(0);
      });

  } catch (err) {
    console.error("Audit Import Failed:", err.stack);
    process.exit(1);
  }
};

run();
