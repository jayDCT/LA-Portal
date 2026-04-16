const express = require("express");

const router = express.Router();

const liaisonStageController = require("../controllers/liaisonStageController");

const { verifyToken } = require("../middleware/authMiddleware");



/**

 * Admin-only middleware can be added if needed

 */



router.post("/", verifyToken, liaisonStageController.createLiaisonStage);

router.get("/", verifyToken, liaisonStageController.getAllLiaisonStages);

router.get("/:id", verifyToken, liaisonStageController.getLiaisonStageById);

router.put("/:id", verifyToken, liaisonStageController.updateLiaisonStage);

router.delete("/:id", verifyToken, liaisonStageController.deleteLiaisonStage);



module.exports = router;

