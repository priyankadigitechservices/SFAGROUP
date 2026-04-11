const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });
const { User } = require("./Models/userSchema");

async function checkUser() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const user = await User.findOne({ name: /REREVS SINGH/i });
        if (!user) {
            console.log("User not found");
            return;
        }

        console.log("User:", user.name);
        console.log("User HQ ID:", user.hq);
        console.log("User Roles:", user.role);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
    }
}

checkUser();
