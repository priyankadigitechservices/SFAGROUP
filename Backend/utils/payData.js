const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");

const defaultCollectedBy = new mongoose.Types.ObjectId("68728e23cd73be77b9845b74");
const defaultBeneficiary = new mongoose.Types.ObjectId("68728e1fcd73be77b98457d0");

const modeOfPayOptions = ["Cash", "UPI", "Bank Transfer", "Cheque", "Other"];
const monthOptions = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function validateEnum(value, allowedValues, defaultValue) {
  return allowedValues.includes(value) ? value : defaultValue;
}

const results = [];

fs.createReadStream("payment.csv")
  .pipe(csv({ mapHeaders: ({ header }) => header.trim() }))
  .on("data", (row) => {
    try {
      const collectedById = row["RECEIVED BY"]?.trim();

      // Clean amount string (remove weird chars)
      const rawAmount = row["AMOUNT"]?.replace(/[^\d.]/g, "") || "0";
      const amount = parseFloat(rawAmount);

      // Validate date
      const date = new Date(row["DATE"]);
      const dateOfPay = isNaN(date) ? new Date() : date;

      const payment = {
        sfaId: row["SFA ID"]?.trim() || null,
        user: null, // CMS ID removed as per your request
        transactionId: null, // Not present in CSV
        dateOfPay,
        amount,
        modeOfPay: validateEnum(row["MODE OF PAY"]?.trim(), modeOfPayOptions, "Cash"),
        remark: row["REMARK"]?.trim() || "",
        collectionMonth: monthOptions[dateOfPay.getMonth()] || "August",
        collectionYear: dateOfPay.getFullYear() || 2025,
        beneficiaries: defaultBeneficiary,
        // Assuming RECEIVED BY is a string name, not ObjectId
        collectedBy: defaultCollectedBy,
        collectionType: "General",
      };

      results.push(payment);
    } catch (error) {
      console.error("❌ Error processing row:", row, error.message);
    }
  })
  .on("end", () => {
    fs.writeFileSync("payments.json", JSON.stringify(results, null, 2));
    console.log(`✅ Extracted ${results.length} payments. Saved to payments.json`);
  });
