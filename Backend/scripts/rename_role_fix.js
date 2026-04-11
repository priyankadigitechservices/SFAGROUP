const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const renameRole = async () => {
    try {
        console.log('Connecting to MongoDB using DATABASE_URL from .env');
        await mongoose.connect(process.env.DATABASE_URL);
        console.log('Connected to MongoDB');

        // Path is relative to the script's CWD (which will be Backend)
        const { User } = require('./Models/userSchema');

        // Note: $ is the positional operator, but we don't have a specific index yet.
        // We want to replace "Committee Member" with "General Committee Member" in the array.
        // The correct syntax for Mongoose/MongoDB updateMany with array filter is:
        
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
