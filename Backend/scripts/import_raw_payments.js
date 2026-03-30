const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { RawPaymentRecord } = require("../Models/rawPaymentRecordSchema");

const CSV_PATH = "C:\\Users\\priya\\OneDrive\\Desktop\\sfa collection data\\jan 2026.csv";
const MONTH_FIELD = "January 2026";

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB. Starting raw collection data import...");

    // Remove old records for this month to avoid duplicates if re-run
    await RawPaymentRecord.deleteMany({ monthField: MONTH_FIELD });
    console.log(`🧹 Cleared existing raw records for ${MONTH_FIELD}`);

    const records = [];

    fs.createReadStream(CSV_PATH)
      .pipe(csv({ skipLines: 3 })) // Skip first 3 headers mostly
      .on("data", (row) => {
        // Find amount, stripping commas and currency
        const amountStr = row["AMOUNT"]?.replace(/[^0-9.]/g, "");
        const amount = parseFloat(amountStr) || 0;

        if (!row["SFA ID"]) return; // skip empty rows

        records.push({
          monthField: MONTH_FIELD.trim(),
          slNo: (row["SL.NO."] || row["SL.NO"] || "").toString().trim(),
          date: (row["DATE"] || "").toString().trim(),
          lobby: (row["LOBBY "] || row["LOBBY"] || "").toString().trim(),
          sfaId: (row["SFA ID"] || "").toString().trim(),
          name: (row["NAME"] || "").toString().trim(),
          cmsId: (row["CMS ID"] || "").toString().trim(),
          receivedBy: (row["RECEIVED BY "] || row["RECEIVED BY"] || "").toString().trim(),
          amount: amount,
          modeOfPay: (row["MODE OF PAY"] || "").toString().trim(),
          remark: (row["REMARK"] || "").toString().trim(),
          zone: "NR",
          division: "Delhi"
        });
      })
      .on("end", async () => {
        console.log(`📄 Parsed ${records.length} records from CSV.`);
        
        // Batch insert
        const BATCH_SIZE = 1000;
        for (let i = 0; i < records.length; i += BATCH_SIZE) {
            const batch = records.slice(i, i + BATCH_SIZE);
            await RawPaymentRecord.insertMany(batch);
            console.log(`⏳ Inserted batch ${i} to ${i + batch.length}...`);
        }

        console.log("🎉 Successfully imported all raw payment records!");
        process.exit(0);
      });

  } catch (err) {
    console.error("❌ Failed to process CSV:", err);
    process.exit(1);
  }
};

run();
