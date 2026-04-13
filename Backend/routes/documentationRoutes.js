const express = require("express");
const router = express.Router();
const {
  getDocumentation,
  createOrUpdateDocumentation,
  deleteDocumentation,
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

module.exports = router;
