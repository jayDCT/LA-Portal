const SourceCategory = require("../models/SourceCategory");
const User = require("../models/User");
const { ObjectId } = require("mongoose").Types;

exports.createSourceCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.user_id;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Source category name is required" });
    }

    const user = await User.findOne({ _id: userId, status: "active" });
    if (!user) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    const existingCategory = await SourceCategory.findOne({ 
      name: String(name).trim(), 
      status: "active" 
    });

    if (existingCategory) {
      return res.status(400).json({ message: "Source category already exists" });
    }

    const newItem = new SourceCategory({
      userId,
      name: String(name).trim(),
      created_by: req.user.user_id,
    });

    await newItem.save();

    return res.status(201).json({
      message: "Source category created successfully",
      data: newItem,
    });
  } catch (error) {
    console.error("Create SourceCategory Error:", error);
    return res.status(500).json({
      message: "Failed to create source category",
      error: error.message,
    });
  }
};

exports.getAllSourceCategories = async (req, res) => {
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
    const items = await SourceCategory.find(query).populate("userId", "name email role");

    return res.status(200).json({
      message: "Source categories fetched successfully",
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get SourceCategories Error:", error);
    return res.status(500).json({
      message: "Failed to fetch source categories",
      error: error.message,
    });
  }
};

exports.updateSourceCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Source category name is required" });
    }

    const existing = await SourceCategory.findOne({
      _id: id,
      status: "active",
    });

    if (!existing) {
      return res.status(404).json({ message: "Source category not found" });
    }

    const duplicateCheck = await SourceCategory.findOne({
      _id: { $ne: id },
      name: String(name).trim(),
      status: "active"
    });

    if (duplicateCheck) {
      return res.status(400).json({ message: "Source category name already exists" });
    }

    existing.name = String(name).trim();
    existing.updated_by = req.user.user_id;
    existing.updated_at = new Date();

    await existing.save();

    return res.status(200).json({
      message: "Source category updated successfully",
      data: existing,
    });
  } catch (error) {
    console.error("Update SourceCategory Error:", error);
    return res.status(500).json({
      message: "Failed to update source category",
      error: error.message,
    });
  }
};

exports.deleteSourceCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await SourceCategory.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Source category not found",
      });
    }

    return res.status(200).json({
      message: "Source category deleted permanently",
    });
  } catch (error) {
    console.error("Delete SourceCategory Error:", error);
    return res.status(500).json({
      message: "Failed to delete source category",
      error: error.message,
    });
  }
};
