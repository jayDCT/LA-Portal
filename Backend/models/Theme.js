const mongoose = require("mongoose");

const themeSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true // One theme per user
  },

  company: {
    type: String,
    trim: true,
    default: ""
  },

  theme: {
    type: String,
    trim: true,
    required: true // Color hex string (e.g., #ff0000)
  },

  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  created_at: {
    type: Date,
    default: Date.now
  },

  updated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  updated_at: {
    type: Date
  }
});

const Theme = mongoose.models.Theme || mongoose.model("Theme", themeSchema);
module.exports = Theme;
