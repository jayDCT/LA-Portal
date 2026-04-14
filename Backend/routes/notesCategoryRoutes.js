const express = require("express");
const router = express.Router();
const {
  createNotesCategory,
  getAllNotesCategories,
  updateNotesCategory,
  deleteNotesCategory
} = require("../controllers/notesCategoryController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createNotesCategory);
router.get("/", verifyToken, getAllNotesCategories);
router.put("/:category_id", verifyToken, updateNotesCategory);
router.delete("/:category_id", verifyToken, deleteNotesCategory);

module.exports = router;
