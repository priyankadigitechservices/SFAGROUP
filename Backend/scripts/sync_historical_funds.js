const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { User } = require("../Models/userSchema");
const { Collection } = require("../Models/collectionSchema");

const historicalData = [
  // SPECIAL COLLECTIONS (Death Cases) - Contribution usually fixed to 500
  { sfaId: "SFA0044", month: "August", year: 2023, fund: 23660, contribution: 500 },
  { sfaId: "SFA3323", month: "January", year: 2024, fund: 20000, contribution: 500 },
  { sfaId: "SFA1221", month: "May", year: 2024, fund: 20000, contribution: 500 },
  { sfaId: "SFA4129", month: "June", year: 2024, fund: 20000, contribution: 500 },
  { sfaId: "SFA2008", month: "February", year: 2025, fund: 25000, contribution: 500 },
  { sfaId: "SFA2369", month: "October", year: 2025, fund: 25000, contribution: 500 },
  { sfaId: "SFA4118", month: "March", year: 2026, fund: 25000, contribution: 500 },

  // NORMAL COLLECTIONS (Monthly)
  { name: "Rajan Kumar", month: "February", year: 2023, fund: 23660, contribution: 40 },
  { name: "Ashutosh Kumar", month: "February", year: 2023, fund: 23660, contribution: 40 },
  { name: "Vikash Saini", month: "April", year: 2023, fund: 20000, contribution: 50 },
  { name: "Ramkesh Meena", month: "December", year: 2024, fund: 25000, contribution: 15 },
  { name: "Manish Kumar Sharma", month: "June", year: 2025, fund: 25000, contribution: 40 },
  { name: "Anuj Kumar", month: "December", year: 2025, fund: 25000, contribution: 20 },
  // ... more can be added based on your sheet
];

const updateLedger = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to DB...");

    for (const item of historicalData) {
      let query = {};
      
      if (item.sfaId) {
        // Find by SFA ID (Deceased/Special)
        const user = await User.findOne({ sfaId: item.sfaId });
        if (user) query.beneficiaryId = user._id;
      } else {
        // Find by Name (Normal)
        const user = await User.findOne({ name: new RegExp(`^${item.name}$`, "i") });
        if (user) query.beneficiaryId = user._id;
      }

      const monthDate = new Date(`${item.month} 1, ${item.year}`);
      query.createdAt = {
          $gte: new Date(monthDate.setHours(0,0,0,0)),
          $lte: new Date(monthDate.setHours(23,59,59,999))
      };

      const result = await Collection.findOneAndUpdate(
        query,
        { 
          amount: item.fund, // Money received by beneficiary
          contributionPerMember: item.contribution // Contribution logic
        },
        { new: true }
      );

      if (result) {
        console.log(`[UPDATED] ${item.name || item.sfaId} (${item.month} ${item.year}): Fund ₹${item.fund}, Contribution ₹${item.contribution}`);
      } else {
        console.warn(`[MISSING] No collection found for ${item.name || item.sfaId} in ${item.month} ${item.year}`);
      }
    }

    console.log("Sync complete!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

updateLedger();
