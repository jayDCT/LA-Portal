const mongoose = require('mongoose');

const documentationSchema = new mongoose.Schema({
  policies: {
    type: String,
    default: ''
  },
  cmdaMasterPlan: {
    type: String,
    default: ''
  },
  wikipedia: {
    type: String,
    default: ''
  },
  guidelineValue: {
    type: String,
    default: ''
  },
  created_by: {
    type: String,
    required: true
  },
  updated_by: {
    type: String
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to update the updated_at field
documentationSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

module.exports = mongoose.model('Documentation', documentationSchema);
