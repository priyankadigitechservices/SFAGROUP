
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: "./.env" });

const { User } = require("../Models/userSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");

const DUMMY_ID = new mongoose.Types.ObjectId("65e0a0a0a0a0a0a0a0a0a0a0");
const CSV_PATH = "C:\\Users\\priya\\OneDrive\\Desktop\\sfa collection data\\all division members data.csv";

const getModelIdByName = async (Model, name) => {
  if (!name || name === "NULL" || name === "Not defined") return null;
  const doc = await Model.findOne({ name: new RegExp('^' + name.trim() + '$', 'i') });
  return doc ? doc._id : null;
};

const run = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB.");

    const dummyId = new mongoose.Types.ObjectId("600000000000000000000001");
    const approvedById = dummyId;
    const formId = dummyId;

    const { Zone } = require("../Models/zoneSchema");
    const { Division } = require("../Models/divisionSchema");
    const { HQ } = require("../Models/headquarterSchema");
    const { Designation } = require("../Models/designationSchema");

    const toId = (val) => (val && val.toString().trim().length === 24) ? new mongoose.Types.ObjectId(val.toString().trim()) : undefined;
    const toDate = (val) => {
      if (!val || val === "NULL" || val === "" || val === "Not defined") return undefined;
      try {
        if (val.includes("/")) {
          const parts = val.split("/");
          if (parts.length === 3) {
            const [d, m, y] = parts;
            const dateObj = new Date(`${y}-${m}-${d}`);
            return isNaN(dateObj) ? undefined : dateObj;
          }
        }
        const d = new Date(val);
        return isNaN(d) ? undefined : d;
      } catch (e) {
        return undefined;
      }
    };

    const results = [];
    fs.createReadStream(CSV_PATH)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", async () => {
        console.log(`📄 Parsed ${results.length} members from CSV.`);

        let successCount = 0;
        let skipCount = 0;
        let errorCount = 0;

        for (const row of results) {
          try {
            const phone = row.phone?.trim();
            const email = row.email?.trim()?.toLowerCase();
            const sfaId = row.sfaId?.trim()?.toUpperCase();

            if (!sfaId && !phone && !email) {
              skipCount++;
              continue;
            }

            // check duplication
            const trimmedSfaId = sfaId?.toString().trim().toUpperCase();
            const trimmedPhone = phone?.toString().trim();
            const trimmedEmail = email?.toString().trim().toLowerCase();

            let existingUser = await User.findOne({
              $or: [
                ...(trimmedSfaId ? [{ sfaId: trimmedSfaId }] : []),
                ...(trimmedEmail ? [{ email: trimmedEmail }] : []),
                ...(trimmedPhone ? [{ phone: trimmedPhone }] : [])
              ]
            });

            const zoneId = toId(row.railway_zone) || toId(row.zoneId) || await getModelIdByName(Zone, row.railway_zone) || await getModelIdByName(Zone, row.railway_zone);
            const divisionId = toId(row.division) || toId(row.divisionId) || await getModelIdByName(Division, row.division) || await getModelIdByName(Division, row.divisionName);
            const lobbyId = toId(row.hq) || toId(row.hqId) || await getModelIdByName(HQ, row.hq) || await getModelIdByName(HQ, row.hqName) || await getModelIdByName(HQ, row.lobby);
            const designationId = toId(row.designation) || toId(row.designationId) || await getModelIdByName(Designation, row.designation) || await getModelIdByName(Designation, row.designationName);

            if (existingUser) {
              // If it has dummy ID, update it!
              if (existingUser.hq?.toString() === DUMMY_ID.toString() || existingUser.division?.toString() === DUMMY_ID.toString()) {
                existingUser.railway_zone = zoneId || existingUser.railway_zone;
                existingUser.division = divisionId || existingUser.division;
                existingUser.hq = lobbyId || existingUser.hq;
                existingUser.designation = designationId || existingUser.designation;
                await existingUser.save();
                successCount++;
              } else {
                skipCount++;
              }
              continue;
            }

            // Create User
            const passwordStr = row.password || (sfaId + "123");
            const hashedPassword = await bcrypt.hash(passwordStr, 10);

            const newUser = new User({
              name: row.name?.toString().trim().toUpperCase(),
              email: trimmedEmail || (trimmedSfaId + "@sfa.com"),
              phone: trimmedPhone || "0000000000",
              dob: toDate(row.dob),
              gender: row.gender || "not specified",
              password: hashedPassword,
              role: ["Member"],
              railway_zone: zoneId || DUMMY_ID,
              division: divisionId || DUMMY_ID,
              hq: lobbyId || DUMMY_ID,
              department: toId(row.department),
              subDepartment: toId(row.subDepartment),
              designation: designationId || DUMMY_ID,
              sfaId: sfaId,
              membershipStatus: "approved",
              isActive: true
            });

            const savedUser = await newUser.save();

            // Create Membership Details
            const nominees = [];
            for (let i = 0; i < 5; i++) {
              if (row[`formData.nominees[${i}].name`]) {
                nominees.push({
                  name: row[`formData.nominees[${i}].name`],
                  relation: row[`formData.nominees[${i}].relation`],
                  dob: row[`formData.nominees[${i}].dob`] ? new Date(row[`formData.nominees[${i}].dob`]) : new Date(),
                  percentage: parseFloat(row[`formData.nominees[${i}].percentage`]) || 0
                });
              }
            }

            const membershipDetails = new SfaMembershipDetails({
              userId: savedUser._id,
              formId: formId,
              workingStatus: row.workingStatus || "working",
              joiningDate: toDate(row.joiningDate) || null,
              formData: {
                fatherName: row["formData.fatherName"] || row.fatherName || "Not defined",
                pfNumber: row["formData.pfNumber"] || "Not defined",
                hrmsId: row["formData.hrmsId"] || "Not defined",
                cmsId: row["formData.cmsId"] || "Not defined",
                whatsappNumber: row["formData.whatsappNumber"] || row.phone || "Not defined",
                bloodGroup: row["formData.bloodGroup"] || "Not defined",
                dateOfBirth: row["formData.dateOfBirth"] || row.dob || "Not defined",
                nominees: nominees
              },
              approvedBy: approvedById,
              approvedAt: new Date()
            });

            const savedDetails = await membershipDetails.save();

            // Link details back to user
            savedUser.membershipRecordId = savedDetails._id;
            await savedUser.save();

            successCount++;
            if (successCount % 100 === 0) console.log(`⏳ Imported ${successCount} members...`);

          } catch (err) {
            console.error(`❌ Error importing row ${row.name}:`, err.message);
            errorCount++;
          }
        }

        console.log(`\n🏁 Import Complete!`);
        console.log(`✅ Success: ${successCount}`);
        console.log(`⏭️ Skipped (Duplicates/Empty): ${skipCount}`);
        console.log(`❌ Errors: ${errorCount}`);
        process.exit(0);
      });

  } catch (err) {
    console.error("🔥 Fatal Error:", err);
    process.exit(1);
  }
};

run();
