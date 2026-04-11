const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

// Direct imports from same directory structure
const { Zone } = require("./Models/zoneSchema");
const { HQ } = require("./Models/headquarterSchema");
const { Division } = require("./Models/divisionSchema");

async function test() {
  try {
    console.log("DATABASE_URL:", process.env.DATABASE_URL);
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    const [zonesCount, divisionsCount, hqsCount] = await Promise.all([
      Zone.countDocuments({ isActive: { $ne: false } }),
      Division.countDocuments({ isActive: { $ne: false } }),
      HQ.countDocuments({ isActive: { $ne: false } })
    ]);

    const [allZones, allDivisions, allHQs] = await Promise.all([
      Zone.countDocuments({}),
      Division.countDocuments({}),
      HQ.countDocuments({})
    ]);

    console.log(`Active -> Zones: ${zonesCount}, Divisions: ${divisionsCount}, HQs: ${hqsCount}`);
    console.log(`Total  -> Zones: ${allZones}, Divisions: ${allDivisions}, HQs: ${allHQs}`);

    if (zonesCount === 0 && allZones > 0) {
      const sample = await Zone.findOne({});
      console.log("Sample Zone status:", sample.isActive);
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

test();
