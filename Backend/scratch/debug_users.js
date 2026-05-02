
const mongoose = require("mongoose");
require("dotenv").config();

const checkUsers = async () => {
  try {
    const url = process.env.DATABASE_URL || "mongodb://localhost:27017/SFA_Group";
    await mongoose.connect(url);
    const User = mongoose.model("User", new mongoose.Schema({ role: [String], sfaId: String, isActive: Boolean }, { strict: false }), "users");
    
    const count = await User.countDocuments({});
    console.log("Total users in DB:", count);

    const members = await User.countDocuments({ role: "Member" });
    console.log("Users with 'Member' role:", members);

    const activeMembers = await User.countDocuments({ role: "Member", isActive: true });
    console.log("Active users with 'Member' role:", activeMembers);

    const sfaMembers = await User.countDocuments({ role: "Member", isActive: true, sfaId: { $ne: null } });
    console.log("Active users with 'Member' role and sfaId:", sfaMembers);

    const firstUser = await User.findOne({});
    console.log("First user sample data:", JSON.stringify(firstUser, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkUsers();
