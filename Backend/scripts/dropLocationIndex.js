const mongoose = require('mongoose');
require('dotenv').config();

async function dropLocationIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const db = mongoose.connection.db;
    const locationsCollection = db.collection('locations');

    // Drop the unique index on location field
    try {
      await locationsCollection.dropIndex('location_1');
    } catch (error) {
      if (error.code === 27) {
        // Index does not exist, no need to drop
      } else {
        throw error;
      }
    }

    // Show remaining indexes
    try {
      await locationsCollection.indexInformation();
    } catch (err) {
      // Could not retrieve indexes list
    }
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

dropLocationIndex();
