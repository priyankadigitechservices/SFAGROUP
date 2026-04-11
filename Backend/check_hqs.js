const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });

async function checkHQs() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const hqs = await mongoose.model("hq", new mongoose.Schema({ name: String })).find();
        hqs.forEach(h => console.log(`HQ: ${h.name} ID: ${h._id}`));

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
    }
}

checkHQs();
