const NotesCategory = require("../models/NotesCategory");
const { ObjectId } = require('mongoose').Types;

exports.createNotesCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    // Check if category with same name already exists
    const existingCategory = await NotesCategory.findOne({ name: name.trim() });
    if (existingCategory) {
      return res.status(400).json({ message: "Notes category with this name already exists" });
    }

    const newCategory = new NotesCategory({
      name: name.trim(),
      created_by: req.user.user_id
    });

    await newCategory.save();

    return res.status(201).json({
      message: "Notes category created successfully",
      data: newCategory
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to create notes category",
      error: error.message
    });
  }
};

exports.getAllNotesCategories = async (req, res) => {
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
    
    const categories = await NotesCategory.find(query).sort({ name: 1 });

    return res.status(200).json({
      message: "Notes categories fetched successfully",
      count: categories.length,
      data: categories
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch notes categories",
      error: error.message
    });
  }
};

exports.updateNotesCategory = async (req, res) => {
  try {
    const { category_id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const existingCategory = await NotesCategory.findOne({
      _id: category_id,
      status: "active"
    });

    if (!existingCategory) {
      return res.status(404).json({ message: "Notes category not found" });
    }

    // Check if another category with the same name exists
    const duplicateCategory = await NotesCategory.findOne({
      name: name.trim(),
      _id: { $ne: category_id }
    });

    if (duplicateCategory) {
      return res.status(400).json({ message: "Notes category with this name already exists" });
    }

    existingCategory.name = name.trim();
    existingCategory.updated_by = req.user.user_id;
    existingCategory.updated_at = new Date();

    await existingCategory.save();

    return res.status(200).json({
      message: "Notes category updated successfully",
      data: existingCategory
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to update notes category",
      error: error.message
    });
  }
};

exports.deleteNotesCategory = async (req, res) => {
  try {
    const { category_id } = req.params;

    const deletedCategory = await NotesCategory.findByIdAndDelete(category_id);

    if (!deletedCategory) {
      return res.status(404).json({
        message: "Notes category not found"
      });
    }

    return res.status(200).json({
      message: "Notes category deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete notes category",
      error: error.message
    });
  }
};
