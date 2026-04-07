const express = require("express");
const router = express.Router();
const {
  createTransactionType,
  getAllTransactionTypes,
  updateTransactionType,
  deleteTransactionType,
} = require("../controllers/transactionTypeController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createTransactionType);
router.get("/", verifyToken, getAllTransactionTypes);
router.put("/:id", verifyToken, updateTransactionType);
router.delete("/:id", verifyToken, deleteTransactionType);

module.exports = router;
