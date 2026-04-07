const express = require("express");
const router = express.Router();
const {
  createSource,
  getAllSources,
  updateSource,
  deleteSource,
} = require("../controllers/sourceController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createSource);
router.get("/", verifyToken, getAllSources);
router.put("/:id", verifyToken, updateSource);
router.delete("/:id", verifyToken, deleteSource);

module.exports = router;
