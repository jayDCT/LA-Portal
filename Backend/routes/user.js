const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post("/create", upload.single("logoImg"), userController.createUser);
router.put("/update/:user_id", authMiddleware.verifyToken, upload.single("logoImg"), userController.updateUser);
router.get("/all", authMiddleware.verifyToken, userController.getAllUsers);
router.delete("/delete/:user_id", authMiddleware.verifyToken, userController.deleteUser);
router.get("/:id",authMiddleware.verifyToken, userController.getUserById)

module.exports = router;
