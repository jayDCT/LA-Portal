const mongoose = require('mongoose');
require('dotenv').config();

async function dropLocationIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const locationsCollection = db.collection('locations');

    // Drop the unique index on location field
    try {
      await locationsCollection.dropIndex('location_1');
      console.log('✅ Successfully dropped location_1 index');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️ Index location_1 does not exist, no need to drop');
      } else {
        throw error;
      }
    }

    // Show remaining indexes
    try {
      const indexes = await locationsCollection.indexInformation();
      console.log('📋 Remaining indexes:', Object.keys(indexes));
    } catch (err) {
      console.log('ℹ️ Could not retrieve indexes list');
    }

    console.log('🎉 Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

dropLocationIndex();
