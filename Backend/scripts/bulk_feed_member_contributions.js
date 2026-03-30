const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { Collection } = require("../Models/collectionSchema");

/**
 * Historical Contribution Amounts per Member (Extracted from Screenshot)
 */
const monthlyContributions = [
  { month: "February", year: 2023, amountPerMember: 40 },
  { month: "March", year: 2023, amountPerMember: 35 },
  { month: "April", year: 2023, amountPerMember: 50 },
  { month: "May", year: 2023, amountPerMember: 30 },
  { month: "June", year: 2023, amountPerMember: 30 },
  { month: "July", year: 2023, amountPerMember: 30 },
  { month: "August", year: 2023, amountPerMember: 30 },
  { month: "September", year: 2023, amountPerMember: 25 },
  { month: "October", year: 2023, amountPerMember: 25 },
  { month: "November", year: 2023, amountPerMember: 30 },
  { month: "December", year: 2023, amountPerMember: 40 },
  { month: "January", year: 2024, amountPerMember: 35 },
  { month: "February", year: 2024, amountPerMember: 30 },
  { month: "March", year: 2024, amountPerMember: 30 },
  { month: "April", year: 2024, amountPerMember: 25 },
  { month: "May", year: 2024, amountPerMember: 10 },
  { month: "June", year: 2024, amountPerMember: 10 },
  // No collections for July-Nov 2024
  { month: "December", year: 2024, amountPerMember: 15 },
  { month: "January", year: 2025, amountPerMember: 10 },
  { month: "February", year: 2025, amountPerMember: 10 },
  { month: "March", year: 2025, amountPerMember: 10 },
  { month: "April", year: 2025, amountPerMember: 30 },
  { month: "May", year: 2025, amountPerMember: 20 },
  { month: "June", year: 2025, amountPerMember: 40 },
  { month: "July", year: 2025, amountPerMember: 25 },
  { month: "August", year: 2025, amountPerMember: 15 },
  // Sep 2025 No collection
  { month: "October", year: 2025, amountPerMember: 10 },
  { month: "November", year: 2025, amountPerMember: 15 },
  { month: "December", year: 2025, amountPerMember: 20 },
  { month: "January", year: 2026, amountPerMember: 10 },
];

const feedMemberContributions = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to MongoDB for bulk contribution sync...");

    for (const item of monthlyContributions) {
      const monthStart = new Date(`${item.month} 1, ${item.year}`);
      const monthEnd = new Date(new Date(monthStart).setMonth(monthStart.getMonth() + 1));

      // Batch update ALL 'general' collections in this month
      const result = await Collection.updateMany(
        {
          collectionType: "general",
          createdAt: {
            $gte: monthStart,
            $lt: monthEnd
          }
        },
        { contributionPerMember: item.amountPerMember }
      );

      if (result.modifiedCount > 0) {
        console.log(`[UPDATED] ${item.month} ${item.year}: Applied ₹${item.amountPerMember} to ${result.modifiedCount} collections.`);
      }
    }

    console.log("\nMember contribution feeding finished successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Feeding failed:", err.message);
    process.exit(1);
  }
};

feedMemberContributions();
