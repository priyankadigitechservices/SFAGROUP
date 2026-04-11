const mongoose = require('mongoose');
require('dotenv').config();

const renameRole = async () => {
    try {
        let dbUrl = process.env.DATABASE_URL;
        if (dbUrl) {
           dbUrl = dbUrl.replace(/^["']|["']$/g, '').trim();
        }
        
        console.log('Connecting to MongoDB...');
        await mongoose.connect(dbUrl);
        console.log('Connected to MongoDB');

        const { User } = require('../Models/userSchema');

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
