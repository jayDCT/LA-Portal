const mongoose = require("mongoose");

const PropertyTypeSchema = new mongoose.Schema({
  property_type: {
    type: String,
    required: true,
    trim: true,
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },

  created_by: String,
  created_at: { type: Date, default: Date.now },

  updated_by: String,
  updated_at: Date,
});

PropertyTypeSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model("PropertyType", PropertyTypeSchema);
