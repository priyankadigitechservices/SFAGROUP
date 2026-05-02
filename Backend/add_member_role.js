const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });
const { User } = require("./Models/userSchema");

async function addMemberRole() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const user = await User.findOne({ email: "jdgg@gmail.com" });
        if (!user) {
            console.log("User not found for email: jdgg@gmail.com");
            return;
        }

        if (user.role.includes("Member")) {
            console.log("User already has Member role.");
        } else {
            user.role.push("Member");
            await user.save();
            console.log("Member role added to user jdgg@gmail.com");
        }

        console.log("Updated Roles:", JSON.stringify(user.role));

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
        process.exit(0);
    }
}

addMemberRole();
