const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { isAuthenticated } = require("../middleware/auth");
const { allowRoles } = require("../middleware/role");
const upload = require("../middleware/upload");

router.use(isAuthenticated, allowRoles("student", "faculty", "other"));

router.get("/dashboard", userController.dashboard);
router.get("/profile", userController.viewProfile);
router.post("/profile/edit", upload.single("photo"), userController.editProfile);
router.get("/transactions", userController.transactions);
router.get("/available-books", userController.availableBooks);

module.exports = router;