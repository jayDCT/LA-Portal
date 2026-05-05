const express = require("express");
const router = express.Router();
const leadController = require("../controllers/leadController");
const upload = require("../middleware/uploadMiddleware");
 
const { verifyToken } = require("../middleware/authMiddleware");
 
router.post("/create", verifyToken, upload.fields([
    { name: "fmb_sketch", maxCount: 1 },
    { name: "patta_chitta", maxCount: 1 },
    { name: "other_documentation", maxCount: 10 }
]), leadController.createLead);
router.put("/update/:leadId",verifyToken, upload.fields([
  { name: "fmb_sketch", maxCount: 1 },
  { name: "patta_chitta", maxCount: 1 },
  { name: "other_documentation", maxCount: 10 }
]), leadController.updateLead);
router.delete("/delete/:leadId", verifyToken, leadController.deleteLead);
router.delete("/competitor-analysis/:leadId/:analysisId", verifyToken, leadController.deleteCompetitorAnalysis);
router.get("/pending", verifyToken, leadController.getPendingLeads);
router.get("/all", verifyToken, leadController.getAllLeads);
router.get("/history", verifyToken, leadController.getLeadHistory);
router.get("/history/:leadId", verifyToken, leadController.getLeadHistoryById);
router.get("/approved", verifyToken, leadController.getApprovedLeads);
router.get("/purchased", verifyToken, leadController.getPurchasedLeads);
router.get("/lost", verifyToken, leadController.getLostLeads);
router.get("/lost/approved", verifyToken, leadController.getApprovedLostLeads);
router.get("/:leadId", verifyToken, leadController.getLeadById);
 
// Get all calls (optionally filtered by leadId)
router.get("/calls/all", verifyToken, leadController.getAllCalls);
router.post("/calls/insert-note", verifyToken, leadController.insertIndividualNote);
router.put("/updateSetOfLeads", verifyToken, leadController.updateSetOfLeads);
 
module.exports = router;
