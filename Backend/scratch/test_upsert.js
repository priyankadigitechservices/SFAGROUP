const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const GlobalConfig = require("../Models/globalConfigSchema");
const { Division } = require("../Models/divisionSchema");

async function run() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to DB");
    
    const divisionId = "68ce6bac088ff1234c8b2cfd"; // Ambala
    const query = { 
       configType: "membership_rules",
       zone: null,
       division: null
    };

    if (divisionId && mongoose.Types.ObjectId.isValid(divisionId)) {
      query.division = new mongoose.Types.ObjectId(divisionId);
      const divDoc = await Division.findById(divisionId);
      if (divDoc && divDoc.zone) {
        query.zone = new mongoose.Types.ObjectId(divDoc.zone);
      }
    }

    console.log("Try Upsert with query:", query);

    const config = await GlobalConfig.findOneAndUpdate(
      query,
      { $set: { minJoinAge: 18, maxJoinAge: 25, updatedAt: new Date() } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    console.log("Success:", config);
    process.exit(0);
  } catch (err) {
    console.error("FAILED:", err);
    process.exit(1);
  }
}

run();
