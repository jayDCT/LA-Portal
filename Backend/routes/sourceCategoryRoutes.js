const express = require("express");
const router = express.Router();
const {
  createSourceCategory,
  getAllSourceCategories,
  updateSourceCategory,
  deleteSourceCategory,
} = require("../controllers/sourceCategoryController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createSourceCategory);
router.get("/", verifyToken, getAllSourceCategories);
router.put("/:id", verifyToken, updateSourceCategory);
router.delete("/:id", verifyToken, deleteSourceCategory);

module.exports = router;
