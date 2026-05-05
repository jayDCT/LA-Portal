const express = require("express");
const router = express.Router();
const { 
  getDashboardStats, 
  getLeadSourceDistribution, 
  getTouchStatusDistribution, 
  getUserLeadDistribution,
  getPropertyTypeDistribution,
  getTransactionTypeDistribution
} = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/", verifyToken, getDashboardStats);
router.get("/leadsources", verifyToken, getLeadSourceDistribution);
router.get("/touchstatus", verifyToken, getTouchStatusDistribution);
router.get("/userdistribution", verifyToken, getUserLeadDistribution);
router.get("/propertytype", verifyToken, getPropertyTypeDistribution);
router.get("/transactiontype", verifyToken, getTransactionTypeDistribution);

module.exports = router;
