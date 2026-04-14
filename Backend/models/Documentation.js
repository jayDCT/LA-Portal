
const mongoose = require('mongoose');

const DocumentationItemSchema = new mongoose.Schema({
  id: { type: String, required: true }, // unique identifier like 'policies', 'cmdaMasterPlan'
  label: { type: String, required: true }, 
  url: { type: String, default: '' },
  visible: { type: Boolean, default: true },
  icon: { type: String, default: 'FileText' }, // icon name for sidebar
  order: { type: Number, default: 0 } // for sorting
});

const DocumentationSchema = new mongoose.Schema({
  items: [DocumentationItemSchema], // Array of documentation items
  
  // Keep legacy fields for backward compatibility (optional migration)
  policies: { type: String, default: '' },
  cmdaMasterPlan: { type: String, default: '' },
  wikipedia: { type: String, default: '' },
  guidelineValue: { type: String, default: '' },
  visibility: { type: mongoose.Schema.Types.Mixed, default: {} },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date }
});

DocumentationSchema.pre('save', function () {
  this.updated_at = new Date();
});

module.exports = mongoose.model('Documentation', DocumentationSchema);