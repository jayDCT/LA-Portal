const express = require("express");
const router = express.Router();
const { 
  getDashboardStats, 
  getLeadSourceDistribution, 
  getTouchStatusDistribution, 
  getUserLeadDistribution 
} = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/", verifyToken, getDashboardStats);
router.get("/lead-sources", verifyToken, getLeadSourceDistribution);
router.get("/touch-status", verifyToken, getTouchStatusDistribution);
router.get("/user-distribution", getUserLeadDistribution);

module.exports = router;
