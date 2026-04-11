const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const renameRole = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.DATABASE_URL);
        console.log('Connected to MongoDB');

        // Path is relative TO THIS FILE
        const { User } = require('../Models/userSchema');

        // Positional update for multiple roles array
        const result = await User.updateMany(
            { role: "Committee Member" },
            { $set: { "role.$": "General Committee Member" } }
        );

        console.log(`Updated roles for ${result.modifiedCount} users`);

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error updating roles:', error);
    }
};

renameRole();
