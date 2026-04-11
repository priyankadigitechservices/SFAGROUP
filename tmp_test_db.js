const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: "./Backend/.env" });

const { Zone } = require("./Backend/Models/zoneSchema");
const { HQ } = require("./Backend/Models/headquarterSchema");
const { Division } = require("./Backend/Models/divisionSchema");

async function test() {
  try {
    console.log("Connecting to:", process.env.DATABASE_URL);
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB");

    const [zones, divisions, hqs] = await Promise.all([
      Zone.find({ isActive: { $ne: false } }),
      Division.find({ isActive: { $ne: false } }),
      HQ.find({ isActive: { $ne: false } })
    ]);

    console.log(`Zones: ${zones.length}`);
    console.log(`Divisions: ${divisions.length}`);
    console.log(`HQs: ${hqs.length}`);

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
