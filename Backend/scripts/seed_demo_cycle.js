const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User } = require("../Models/userSchema");
const CollectionCycle = require("../Models/collectionCycleSchema");

const seedDemoCycle = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB for seeding cycle...");

    const admin = await User.findOne({ name: /Raushan/i });
    if (!admin) {
        process.exit(1);
    }
    const divisionId = admin.division;

    // Create an active cycle for March 2026
    const cycle = {
      divisionId: divisionId,
      month: 3, // March
      year: 2026,
      applicationWindow: {
        start: new Date(2026, 2, 1),
        end: new Date(2026, 2, 10)
      },
      verificationWindow: {
        start: new Date(2026, 2, 11),
        end: new Date(2026, 2, 20)
      },
      initiationWindow: {
        start: new Date(2026, 2, 21),
        end: new Date(2026, 2, 31)
      },
      isActive: true,
      createdBy: admin._id
    };

    await CollectionCycle.deleteMany({ divisionId: divisionId, month: 3, year: 2026 });
    await CollectionCycle.create(cycle);
    console.log(`Successfully seeded active cycle for March 2026 for division ${divisionId}.`);

    process.exit(0);
  } catch (error) {
    console.error("Cycle seeding failed:", error);
    process.exit(1);
  }
};

seedDemoCycle();
