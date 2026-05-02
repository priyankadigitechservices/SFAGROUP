const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");

async function check() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to DB");
    const zones = await Zone.find({});
    const divisions = await Division.find({});
    console.log("Zones Count:", zones.length);
    console.log("Divisions Count:", divisions.length);
    console.log("First 5 Divisions:", JSON.stringify(divisions.slice(0,5), null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

check();
