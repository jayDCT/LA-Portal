const express = require("express");
const router = express.Router();
const {
  createPropertyType,
  getAllPropertyTypes,
  updatePropertyType,
  deletePropertyType,
} = require("../controllers/propertyTypeController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createPropertyType);
router.get("/", verifyToken, getAllPropertyTypes);
router.put("/:id", verifyToken, updatePropertyType);
router.delete("/:id", verifyToken, deletePropertyType);

module.exports = router;
