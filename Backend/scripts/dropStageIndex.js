const mongoose = require('mongoose');
require('dotenv').config();

async function dropStageIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const stagesCollection = db.collection('stages');

    // Drop the old unique index on stage_name
    try {
      await stagesCollection.dropIndex('stage_name_1');
      console.log('✅ Successfully dropped stage_name_1 index');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️ Index stage_name_1 does not exist, no need to drop');
      } else {
        throw error;
      }
    }

    // Show remaining indexes
    try {
      const indexes = await stagesCollection.indexInformation();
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

dropStageIndex();
