/**
 * Run this script with:
 *    node convert-users.js
 */
const users_final = require("./users_final.json");

const fs = require("fs");
const csv = require("csv-parser");
const bcrypt = require("bcrypt");
const { ObjectId } = require("mongodb");

// Input CSV + Output JSON
const inputFile = "./Backend/utils/updated_users.csv";
const outputFile = "./Backend/utils/users.json";

// Convert empty string → null
function normalize(value) {
  if (!value || value.toString().trim() === "") return null;
  return value.toString().trim();
}

// Convert to real ObjectId
function toObjectId(value) {
  const v = normalize(value);
  if (!v) return null;

  // Check if valid Mongo ObjectId (24 hex chars)
  const isValid = /^[a-fA-F0-9]{24}$/.test(v);
  if (!isValid) {
    console.warn(`⚠️ Invalid ObjectId detected: ${v}`);
    return null;
  }

  return new ObjectId(v);
}
async function convertCSV() {
  const csvRows = [];
  let invalidPasswordCount = 0;  // <-- added counter

  console.log("📥 Reading CSV...");

  fs.createReadStream(inputFile)
    .pipe(csv())
    .on("data", (row) => csvRows.push(row))
    .on("end", async () => {
      console.log(`📄 Found ${csvRows.length} user records.`);

      const finalUsers = [];

      for (const row of csvRows) {
        try {
          const name = normalize(row.name);
          const email = normalize(row.email);
          const dob = normalize(row.dob) ? new Date(row.dob) : null;
          const phone = normalize(row.phone);
          const avatar = normalize(row.Avatar);
          const designation = normalize(row.designation);
          const sfaId = normalize(row.sfaId);
          const cmsId = normalize(row.cmsId);

          let hashedPassword = null;

          // -------------------- Check password formation --------------------
          if (sfaId && cmsId) {
            const rawPassword = `${sfaId}${cmsId}`;
            hashedPassword = await bcrypt.hash(rawPassword, 10);
          } else {
            console.warn(`⚠️ Missing SFAID or CMSID for: ${name} (email: ${email})`);
            invalidPasswordCount++;   // <-- increment counter
          }

          const userObj = {
            _id: new ObjectId(),

            name,
            email,
            dob,
            phone,

            gender: "not specified",
            password: hashedPassword,
            Avatar: avatar,

            role: row.role
              ? row.role.split(",").map((r) => r.trim())
              : ["Member"],

            division: toObjectId(row.division),
            railway_zone: toObjectId(row.railway_zone),
            lobby: toObjectId(row.lobby),
            hq: toObjectId(row.hq),

            department: toObjectId(row.department),
            subDepartment: toObjectId(row.subDepartment),

            designation,
            sfaId,

            assignedMembers: [],
            assignedCoordinator: null,
            refreshToken: "no token",

            isActive:
              row.isActive &&
              row.isActive.toString().toLowerCase() === "false"
                ? false
                : true,

            hasAcceptedTnC: false,

            createdAt: new Date(),
            updatedAt: new Date(),
          };

          finalUsers.push(userObj);
        } catch (err) {
          console.error("❌ Error processing row:", row, err);
        }
      }

      // Save JSON
      fs.writeFileSync(outputFile, JSON.stringify(finalUsers, null, 2));

      console.log(`\n🎉 Conversion complete → ${outputFile} created!`);

      // -------------------- Print Final Summary --------------------
      console.log(`\n🚨 Total users with missing SFAID or CMSID (password NOT generated): ${invalidPasswordCount}\n`);
    });
}

convertCSV();
