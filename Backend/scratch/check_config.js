const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const GlobalConfig = require("../Models/globalConfigSchema");

async function check() {
  try {
    if (!process.env.DATABASE_URL) {
       console.error("DATABASE_URL is missing");
       process.exit(1);
    }
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Connected to DB");
    const configs = await GlobalConfig.find({});
    console.log("Current Configs:", JSON.stringify(configs, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

check();
