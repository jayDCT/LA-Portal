
const mongoose = require('mongoose');

const DocumentationSchema = new mongoose.Schema({
  policies: { type: String, default: '' },
  cmdaMasterPlan: { type: String, default: '' },
  wikipedia: { type: String, default: '' },
  guidelineValue: { type: String, default: '' },

  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date }
});

// ✅ FIXED PRE HOOK
DocumentationSchema.pre('save', function () {
  this.updated_at = new Date();
});

module.exports = mongoose.model('Documentation', DocumentationSchema);