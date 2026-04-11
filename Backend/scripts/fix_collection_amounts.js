const mongoose = require('mongoose');
const { Collection } = require('../Models/collectionSchema');
require('dotenv').config();

async function migrate() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('Connected to MongoDB');

    // Find collections where contributionPerMember is 0 but amount is small (likely per-member rate)
    const collections = await Collection.find({ 
      $or: [
        { contributionPerMember: 0 },
        { contributionPerMember: { $exists: false } }
      ]
    });

    console.log(`Found ${collections.length} collections to check.`);

    let count = 0;
    for (const col of collections) {
      if (col.amount > 0 && col.amount < 1000) {
        // If amount is small (e.g. 25, 100), it's likely the per-member contribution
        col.contributionPerMember = col.amount;
        await col.save();
        count++;
      }
    }

    console.log(`Updated ${count} collections.`);
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
