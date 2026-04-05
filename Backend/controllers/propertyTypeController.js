const PropertyType = require("../models/PropertyType");
const User = require("../models/User");
const { ObjectId } = require("mongoose").Types;

exports.createPropertyType = async (req, res) => {
  try {
    const { property_type } = req.body;
    const userId = req.user.user_id;

    if (!property_type || !String(property_type).trim()) {
      return res.status(400).json({ message: "Property type is required" });
    }

    const user = await User.findOne({ _id: userId, status: "active" });
    if (!user) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    const newItem = new PropertyType({
      userId,
      property_type: String(property_type).trim(),
      created_by: req.user.user_id,
    });

    await newItem.save();

    return res.status(201).json({
      message: "Property type created successfully",
      data: newItem,
    });
  } catch (error) {
    console.error("Create PropertyType Error:", error);
    return res.status(500).json({
      message: "Failed to create property type",
      error: error.message,
    });
  }
};

exports.getAllPropertyTypes = async (req, res) => {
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
    const items = await PropertyType.find(query).populate("userId", "name email role");

    return res.status(200).json({
      message: "Property types fetched successfully",
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get PropertyTypes Error:", error);
    return res.status(500).json({
      message: "Failed to fetch property types",
      error: error.message,
    });
  }
};

exports.updatePropertyType = async (req, res) => {
  try {
    const { id } = req.params;
    const { property_type } = req.body;

    if (!property_type || !String(property_type).trim()) {
      return res.status(400).json({ message: "Property type is required" });
    }

    const existing = await PropertyType.findOne({
      _id: id,
      status: "active",
    });

    if (!existing) {
      return res.status(404).json({ message: "Property type not found" });
    }

    existing.property_type = String(property_type).trim();
    existing.updated_by = req.user.user_id;
    existing.updated_at = new Date();

    await existing.save();

    return res.status(200).json({
      message: "Property type updated successfully",
      data: existing,
    });
  } catch (error) {
    console.error("Update PropertyType Error:", error);
    return res.status(500).json({
      message: "Failed to update property type",
      error: error.message,
    });
  }
};

exports.deletePropertyType = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await PropertyType.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Property type not found",
      });
    }

    return res.status(200).json({
      message: "Property type deleted permanently",
    });
  } catch (error) {
    console.error("Delete PropertyType Error:", error);
    return res.status(500).json({
      message: "Failed to delete property type",
      error: error.message,
    });
  }
};
