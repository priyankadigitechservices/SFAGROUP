const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });
const { User } = require("./Models/userSchema");

async function checkSpecificUser() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const user = await User.findOne({ email: "jdgg@gmail.com" });
        if (!user) {
            console.log("User not found for email: jdgg@gmail.com");
            return;
        }

        console.log("User:", user.email, "Roles:", JSON.stringify(user.role));

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
        process.exit(0);
    }
}

checkSpecificUser();


