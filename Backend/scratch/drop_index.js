const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

async function run() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to DB");
    
    const collection = mongoose.connection.collection("globalconfigs");
    const indexes = await collection.indexes();
    console.log("Current Indexes:", JSON.stringify(indexes, null, 2));

    // Look for configType_1
    const target = indexes.find(idx => idx.name === "configType_1");
    if (target) {
        console.log("Dropping index configType_1...");
        await collection.dropIndex("configType_1");
        console.log("Index dropped successfully.");
    } else {
        console.log("Index configType_1 not found.");
    }

    process.exit(0);
  } catch (err) {
    console.error("FAILED:", err);
    process.exit(1);
  }
}

run();
