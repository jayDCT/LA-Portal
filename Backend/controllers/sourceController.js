const Source = require("../models/Source");
const User = require("../models/User");
const { ObjectId } = require("mongoose").Types;

exports.createSource = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.user_id;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Source name is required" });
    }

    const user = await User.findOne({ _id: userId, status: "active" });
    if (!user) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    const existingSource = await Source.findOne({ 
      name: String(name).trim(), 
      status: "active" 
    });

    if (existingSource) {
      return res.status(400).json({ message: "Source already exists" });
    }

    const newItem = new Source({
      userId,
      name: String(name).trim(),
      created_by: req.user.user_id,
    });

    await newItem.save();

    return res.status(201).json({
      message: "Source created successfully",
      data: newItem,
    });
  } catch (error) {
    console.error("Create Source Error:", error);
    return res.status(500).json({
      message: "Failed to create source",
      error: error.message,
    });
  }
};

exports.getAllSources = async (req, res) => {
  try {
    const { admin_id } = req.query;
    const query = { status: "active" };
    if (admin_id) {
      try {
        query.created_by = ObjectId(admin_id);
      } catch {
        query.created_by = admin_id;
      }
    }
    const items = await Source.find(query).populate("userId", "name email role");

    return res.status(200).json({
      message: "Sources fetched successfully",
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get Sources Error:", error);
    return res.status(500).json({
      message: "Failed to fetch sources",
      error: error.message,
    });
  }
};

exports.updateSource = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Source name is required" });
    }

    const existing = await Source.findOne({
      _id: id,
      status: "active",
    });

    if (!existing) {
      return res.status(404).json({ message: "Source not found" });
    }

    const duplicateCheck = await Source.findOne({
      _id: { $ne: id },
      name: String(name).trim(),
      status: "active"
    });

    if (duplicateCheck) {
      return res.status(400).json({ message: "Source name already exists" });
    }

    existing.name = String(name).trim();
    existing.updated_by = req.user.user_id;
    existing.updated_at = new Date();

    await existing.save();

    return res.status(200).json({
      message: "Source updated successfully",
      data: existing,
    });
  } catch (error) {
    console.error("Update Source Error:", error);
    return res.status(500).json({
      message: "Failed to update source",
      error: error.message,
    });
  }
};

exports.deleteSource = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Source.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Source not found",
      });
    }

    return res.status(200).json({
      message: "Source deleted permanently",
    });
  } catch (error) {
    console.error("Delete Source Error:", error);
    return res.status(500).json({
      message: "Failed to delete source",
      error: error.message,
    });
  }
};
