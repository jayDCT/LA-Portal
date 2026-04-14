const express = require("express");
const router = express.Router();
const {
  getDocumentation,
  createOrUpdateDocumentation,
  deleteDocumentation,
  toggleDocumentationVisibility,
  addDocumentationItem,
  updateDocumentationItem,
  deleteDocumentationItem
} = require("../controllers/documentationController");

const { verifyToken } = require("../middleware/authMiddleware");

// Get documentation URLs
router.get("/", verifyToken, getDocumentation);

// Create or update documentation URLs
router.post("/", verifyToken, (req, res, next) => {
  next();
}, createOrUpdateDocumentation);

// Delete documentation URLs
router.delete("/:id", verifyToken, deleteDocumentation);

// Toggle documentation visibility (legacy - overall visibility)
router.patch("/:id/toggle-visibility", verifyToken, toggleDocumentationVisibility);

// NEW: Add documentation item
router.post("/:id/items", verifyToken, addDocumentationItem);

// NEW: Update documentation item
router.put("/:id/items/:itemId", verifyToken, updateDocumentationItem);

// NEW: Delete documentation item
router.delete("/:id/items/:itemId", verifyToken, deleteDocumentationItem);

// NEW: Toggle specific item visibility
router.patch("/:id/items/:itemId/toggle", verifyToken, toggleDocumentationVisibility);

module.exports = router;
