const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });
const { User } = require("./Models/userSchema");
const { MemberAssignment } = require("./Models/memberSchema");
// Import all models to register schemas
require("./Models/headquarterSchema");
require("./Models/divisionSchema");
require("./Models/zoneSchema");

async function checkAssignments() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const assignments = await MemberAssignment.find()
            .populate({
                path: "coordinator",
                select: "name hq",
                populate: { path: "hq", select: "name" }
            })
            .populate({
                path: "member",
                select: "name hq",
                populate: { path: "hq", select: "name" }
            });

        console.log("Total assignments in DB:", assignments.length);

        assignments.forEach((a, i) => {
            console.log(`[${i+1}] Coord: ${a.coordinator?.name} (HQ ID: ${a.coordinator?.hq?._id}, Name: ${a.coordinator?.hq?.name}) -> Member: ${a.member?.name} (HQ ID: ${a.member?.hq?._id}, Name: ${a.member?.hq?.name})`);
        });

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
    }
}

checkAssignments();
