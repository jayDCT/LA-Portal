const mongoose = require("mongoose");

const TransactionTypeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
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

TransactionTypeSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model("TransactionType", TransactionTypeSchema);
