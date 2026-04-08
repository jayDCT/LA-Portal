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
  console.log('POST /api/documentation - Request received');
  console.log('Request body:', req.body);
  console.log('Request headers:', req.headers);
  next();
}, createOrUpdateDocumentation);

// Delete documentation URLs
router.delete("/:id", verifyToken, deleteDocumentation);

module.exports = router;
