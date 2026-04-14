const mongoose = require("mongoose");

const NotesCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  },

  created_by: String,
  created_at: { type: Date, default: Date.now },

  updated_by: String,
  updated_at: Date
});

NotesCategorySchema.index({ name: 1, status: 1 });

module.exports = mongoose.model("NotesCategory", NotesCategorySchema);
