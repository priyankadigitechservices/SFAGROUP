const mongoose = require("mongoose");
require("dotenv").config({ path: ".env" });
const { User } = require("./Models/userSchema");
const { MemberAssignment } = require("./Models/memberSchema");
require("./Models/headquarterSchema");

async function testAggregation() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to DB");

        const hqId = "68ce6bac088ff1234c8b2d00"; // UMB HQ ID
        
        console.log("Testing aggregation for HQ ID:", hqId);

        const data = await MemberAssignment.aggregate([
            { $match: {} },
            {
                $lookup: {
                    from: "users",
                    localField: "coordinator",
                    foreignField: "_id",
                    as: "coordinator",
                },
            },
            { $unwind: "$coordinator" },
            {
                $match: {
                    "coordinator.hq": new mongoose.Types.ObjectId(hqId),
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "member",
                    foreignField: "_id",
                    as: "member",
                },
            },
            { $unwind: "$member" },
            {
                $match: {
                    "member.hq": new mongoose.Types.ObjectId(hqId),
                },
            },
            {
                $group: {
                    _id: "$coordinator._id",
                    coordinator: { $first: "$coordinator" },
                    assignedMembers: { $push: "$member" },
                },
            },
        ]);

        console.log("Aggregation results:", JSON.stringify(data, null, 2));

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.connection.close();
    }
}

testAggregation();
