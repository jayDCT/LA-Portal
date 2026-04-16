const LiaisonStage = require("../models/LiaisonStage");
const { ObjectId } = require('mongoose').Types;

/**
 * CREATE Liaison Stage
 */
exports.createLiaisonStage = async (req, res) => {
  try {
    const { stage_name } = req.body;

    if (!stage_name) {
      return res.status(400).json({ message: "Stage name is required" });
    }

    // ensure the same admin/user doesn't recreate a liaison stage with identical name
    const adminId = req.user.user_id;
    const exists = await LiaisonStage.findOne({ stage_name, created_by: adminId });
    if (exists) {
      return res.status(409).json({ message: "Liaison stage already exists for this admin" });
    }

    const liaisonStage = await LiaisonStage.create({
      stage_name,
      created_by: req.user.user_id
    });

    res.status(201).json({
      message: "Liaison stage created successfully",
      data: liaisonStage
    });
    
  } catch (error) {
    console.error("Create Liaison Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * GET All Liaison Stages
 */
exports.getAllLiaisonStages = async (req, res) => {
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
    const liaisonStages = await LiaisonStage.find(query).sort({ stage_id: 1 });

    res.status(200).json({
      count: liaisonStages.length,
      data: liaisonStages
    });
  } catch (error) {
    console.error("Get All Liaison Stages Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * GET Liaison Stage by ID
 */
exports.getLiaisonStageById = async (req, res) => {
  try {
    const liaisonStage = await LiaisonStage.findById(req.params.id);

    if (!liaisonStage) {
      return res.status(404).json({ message: "Liaison stage not found" });
    }

    res.status(200).json({ data: liaisonStage });
  } catch (error) {
    console.error("Get Liaison Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * UPDATE Liaison Stage
 */
exports.updateLiaisonStage = async (req, res) => {
  try {
    const { stage_name } = req.body;

    const liaisonStage = await LiaisonStage.findById(req.params.id);
    if (!liaisonStage) {
      return res.status(404).json({ message: "Liaison stage not found" });
    }

    if (stage_name) {
      const adminId = req.user.user_id;
      const duplicate = await LiaisonStage.findOne({
        stage_name,
        created_by: adminId,
        _id: { $ne: liaisonStage._id }
      });

      if (duplicate) {
        return res.status(409).json({ message: "Liaison stage name already exists" });
      }

      liaisonStage.stage_name = stage_name;
    }

    liaisonStage.updated_by = req.user.user_id;
    liaisonStage.updated_at = new Date();

    await liaisonStage.save();

    res.status(200).json({
      message: "Liaison stage updated successfully",
      data: liaisonStage
    });
  } catch (error) {
    console.error("Update Liaison Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

/**
 * DELETE Liaison Stage
 */
exports.deleteLiaisonStage = async (req, res) => {
  try {
    const liaisonStage = await LiaisonStage.findByIdAndDelete(req.params.id);
    
    if (!liaisonStage) {
      return res.status(404).json({ message: "Liaison stage not found" });
    }

    res.status(200).json({
      message: "Liaison stage deleted successfully",
      data: liaisonStage
    });
  } catch (error) {
    console.error("Delete Liaison Stage Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};
