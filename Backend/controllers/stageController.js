const Stage = require("../models/Stage");
const { ObjectId } = require('mongoose').Types;

/**
 * CREATE Stage
 */
exports.createStage = async (req, res) => {
  try {
    const { stage_name } = req.body;

    if (!stage_name) {
      return res.status(400).json({ message: "Stage name is required" });
    }

    // ensure the same admin/user doesn't recreate a stage with identical name
    const adminId = req.user.user_id;
    const exists = await Stage.findOne({ stage_name, created_by: adminId });
    if (exists) {
      return res.status(409).json({ message: "Stage already exists for this admin" });
    }

    const stage = await Stage.create({
      stage_name,
      created_by: req.user.user_id
    });

    res.status(201).json({
      message: "Stage created successfully",
      data: stage
    });
    
  } catch (error) {
    console.error("Create Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * GET All Stages
 */
exports.getAllStages = async (req, res) => {
  try {
    const { admin_id } = req.query;
    const query = {};
    if (admin_id) {
      try {
        query.created_by = ObjectId(admin_id);
      } catch {
        query.created_by = admin_id;
      }
    }
    const stages = await Stage.find(query).sort({ stage_id: 1 });

    res.status(200).json({
      count: stages.length,
      data: stages
    });
  } catch (error) {
    console.error("Create Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * GET Stage by ID
 */
exports.getStageById = async (req, res) => {
  try {
    const stage = await Stage.findById(req.params.id);

    if (!stage) {
      return res.status(404).json({ message: "Stage not found" });
    }

    res.status(200).json({ data: stage });
  } catch (error) {
    console.error("Create Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * UPDATE Stage
 */
exports.updateStage = async (req, res) => {
  try {
    const { stage_name } = req.body;

    const stage = await Stage.findById(req.params.id);
    if (!stage) {
      return res.status(404).json({ message: "Stage not found" });
    }

    if (stage_name) {
      const adminId = req.user.user_id;
      const duplicate = await Stage.findOne({
        stage_name,
        created_by: adminId,
        _id: { $ne: stage._id }
      });

      if (duplicate) {
        return res.status(409).json({ message: "Stage name already exists" });
      }

      stage.stage_name = stage_name;
    }

    stage.updated_by = req.user.user_id;
    stage.updated_at = new Date();

    await stage.save();

    res.status(200).json({
      message: "Stage updated successfully",
      data: stage
    });
  } catch (error) {
    console.error("Create Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * DELETE Stage
 */
exports.deleteStage = async (req, res) => {
  try {
    const stage = await Stage.findByIdAndDelete(req.params.id);
    
    if (!stage) {
      return res.status(404).json({ message: "Stage not found" });
    }

    res.status(200).json({
      message: "Stage deleted successfully",
      data: stage
    });
  } catch (error) {
    console.error("Delete Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};
