const TransactionType = require("../models/TransactionType");
const User = require("../models/User");
const { ObjectId } = require("mongoose").Types;

exports.createTransactionType = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.user_id;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Transaction type name is required" });
    }

    const user = await User.findOne({ _id: userId, status: "active" });
    if (!user) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    const existingType = await TransactionType.findOne({ 
      name: String(name).trim(), 
      status: "active" 
    });

    if (existingType) {
      return res.status(400).json({ message: "Transaction type already exists" });
    }

    const newItem = new TransactionType({
      userId,
      name: String(name).trim(),
      created_by: req.user.user_id,
    });

    await newItem.save();

    return res.status(201).json({
      message: "Transaction type created successfully",
      data: newItem,
    });
  } catch (error) {
    console.error("Create TransactionType Error:", error);
    return res.status(500).json({
      message: "Failed to create transaction type",
      error: error.message,
    });
  }
};

exports.getAllTransactionTypes = async (req, res) => {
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
    const items = await TransactionType.find(query).populate("userId", "name email role");

    return res.status(200).json({
      message: "Transaction types fetched successfully",
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get TransactionTypes Error:", error);
    return res.status(500).json({
      message: "Failed to fetch transaction types",
      error: error.message,
    });
  }
};

exports.updateTransactionType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Transaction type name is required" });
    }

    const existing = await TransactionType.findOne({
      _id: id,
      status: "active",
    });

    if (!existing) {
      return res.status(404).json({ message: "Transaction type not found" });
    }

    const duplicateCheck = await TransactionType.findOne({
      _id: { $ne: id },
      name: String(name).trim(),
      status: "active"
    });

    if (duplicateCheck) {
      return res.status(400).json({ message: "Transaction type name already exists" });
    }

    existing.name = String(name).trim();
    existing.updated_by = req.user.user_id;
    existing.updated_at = new Date();

    await existing.save();

    return res.status(200).json({
      message: "Transaction type updated successfully",
      data: existing,
    });
  } catch (error) {
    console.error("Update TransactionType Error:", error);
    return res.status(500).json({
      message: "Failed to update transaction type",
      error: error.message,
    });
  }
};

exports.deleteTransactionType = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await TransactionType.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Transaction type not found",
      });
    }

    return res.status(200).json({
      message: "Transaction type deleted permanently",
    });
  } catch (error) {
    console.error("Delete TransactionType Error:", error);
    return res.status(500).json({
      message: "Failed to delete transaction type",
      error: error.message,
    });
  }
};
