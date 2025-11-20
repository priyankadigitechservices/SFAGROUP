const fs = require("fs");
const csv = require("csv-parser");
const { ObjectId } = require("mongodb");

// -----------------------------
// Reference Number Generator
// -----------------------------
function generateReferenceNumber(prefix) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const time = new Date().toISOString().slice(11, 19).replace(/:/g, "");
  const random = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${date}-${time}-${random}`;
}

// -----------------------------
// Safe fallback
// -----------------------------
function safe(value) {
  if (!value || value.trim() === "") return "NA";
  return value.trim();
}

// -----------------------------
// Parse Multi-Line Nominee Block
// -----------------------------
function parseNominees(text) {
  if (!text || typeof text !== "string") return [];

  // Normalize text
  text = text.replace(/\r/g, "").trim();

  // Split by "NOMINEE X :" lines
  const blocks = text
    .split(/NOMINEE\s*\d+\s*:/gi)
    .map(t => t.trim())
    .filter(Boolean);

  return blocks.map(block => {
    const name = block.match(/NAME\s*:\s*(.+)/i)?.[1]?.trim() || "NA";
    const relation = block.match(/RELATION\s*:\s*(.+)/i)?.[1]?.trim() || "NA";
    const percentage = block.match(/SHARE\s*:\s*(\d+)/i)?.[1] || "0";

    return {
      name,
      relation,
      percentage: Number(percentage),
      dob: new Date()
    };
  });
}

// -----------------------------
// Main Conversion Function
// -----------------------------
function convertCSV(csvFile, jsonFile) {
  const results = [];
  let skipped = 0;

  fs.createReadStream(csvFile)
    .pipe(csv())
    .on("data", (row) => {
      try {
        if (!row._id || !ObjectId.isValid(row._id)) {
          skipped++;
          console.log("⚠️ Skipped row (invalid _id):", row);
          return;
        }

        const nominees = parseNominees(row.nomineee);

        const jsonObj = {
          userId: new ObjectId(row._id),
          isActive: row.isActive?.toString().trim() === "true",
          isVerified: false,
          formName: "SFA Details Form",
          formId: generateReferenceNumber("SFA"),
          formStatus: "pending",
          currentStage: "HQ",

          approvalFlow: {
            hqAdmin: { status: "pending", reviewer: null, reviewedAt: null, note: "" },
            divisionAdmin: { status: "pending", reviewer: null, reviewedAt: null, note: "" },
            zoneAdmin: { status: "pending", reviewer: null, reviewedAt: null, note: "" }
          },

          rejectionNote: "",

          formData: {
            fatherName: safe(row["FATHERS NAME"]),
            pfNumber: safe(row.pfNumber),
            hrmsId: safe(row.hrmsId),
            cmsId: safe(row.cmsId),
            bloodGroup: safe(row.bloodGroup),
            whatsappNumber: safe(row.whatsappNumber),
            passportPhoto: safe(row.passportPhoto),
            hrmsScreenshot: safe(row.hrmsScreenshot),
            chalakDalScreenshot: safe(row.chalakDalScreenshot),
            dateOfBirth: "NA",
            nominees
          },

          createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
          updatedAt: new Date()
        };

        results.push(jsonObj);

      } catch (error) {
        skipped++;
        console.error("❌ Error processing row:", row, error);
      }
    })
    .on("end", () => {
      fs.writeFileSync(jsonFile, JSON.stringify(results, null, 2));

      const totalNominees = results.reduce((n, r) => n + r.formData.nominees.length, 0);

      console.log("\n====================================================");
      console.log("✅ CSV → JSON Conversion Completed Successfully");
      console.log("----------------------------------------------------");
      console.log("📂 JSON Output File :", jsonFile);
      console.log("📊 Total Rows Found :", results.length + skipped);
      console.log("📦 Successfully Converted:", results.length);
      console.log("⚠️ Skipped (Invalid/Bad Rows):", skipped);
      console.log("👥 Total Nominees Parsed:", totalNominees);
      console.log("====================================================\n");
    });
}

// Run Conversion
convertCSV(
  "forms.csv",
  "output_form.json"
);
