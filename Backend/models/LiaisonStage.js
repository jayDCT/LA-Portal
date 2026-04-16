const mongoose = require("mongoose");

/**
 * Counter schema for liaison stage auto-increment
 */
const liaisonStageCounterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});

const LiaisonStageCounter =
  mongoose.models.LiaisonStageCounter ||
  mongoose.model("LiaisonStageCounter", liaisonStageCounterSchema);

/**
 * Liaison Stage Master Schema
 */
const liaisonStageSchema = new mongoose.Schema({
  stage_id: {
    type: Number,
    unique: true
  },

  stage_name: {
    type: String,
    required: true,
    trim: true
  },

  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  updated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  created_at: {
    type: Date,
    default: Date.now
  },

  updated_at: {
    type: Date
  }
});

/**
 * Auto-increment stage_id using counter
 */
liaisonStageSchema.pre("save", async function() {
  if (!this.isNew) return;

  try {
    const counter = await LiaisonStageCounter.findOneAndUpdate(
      { _id: "liaison_stage_id" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.stage_id = counter.seq;
  } catch (err) {
    console.error("LiaisonStage pre-save error:", err);
    throw err;
  }
});

module.exports = mongoose.model("LiaisonStage", liaisonStageSchema);
