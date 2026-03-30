const mongoose = require('mongoose');
require('dotenv').config();

async function dropStageIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const db = mongoose.connection.db;
    const stagesCollection = db.collection('stages');

    // Drop the old unique index on stage_name
    try {
      await stagesCollection.dropIndex('stage_name_1');
    } catch (error) {
      if (error.code === 27) {
        // Index does not exist, no need to drop
      } else {
        throw error;
      }
    }

    // Show remaining indexes
    try {
      await stagesCollection.indexInformation();
    } catch (err) {
      // Could not retrieve indexes list
    }
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

dropStageIndex();
