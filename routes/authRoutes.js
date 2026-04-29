const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const upload = require("../middleware/upload");
const { validateRegistration } = require("../middleware/validate");

router.get("/register", authController.getRegister);
router.post("/register", upload.single("photo"), validateRegistration, authController.register);

router.get("/login", authController.getLogin);
router.post("/login", authController.login);

router.get("/logout", authController.logout);

module.exports = router;