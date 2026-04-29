const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { isAuthenticated } = require("../middleware/auth");
const { allowRoles } = require("../middleware/role");
const { validateBook, validateIssue, validateReturn, validateFine } =
require("../middleware/validate");
router.use(isAuthenticated, allowRoles("admin"));
router.get("/dashboard", adminController.dashboard);
router.get("/book/add", adminController.getAddBook);
router.post("/book/add", validateBook, adminController.addBook);
router.get("/book/edit/:id", adminController.getEditBook);
24
router.put("/book/edit/:id", validateBook, adminController.updateBook);
router.get("/books", adminController.getBooks);
router.get("/book/:id", adminController.getBookById);
router.get("/issue", adminController.getIssueBook);
router.post("/issue", validateIssue, adminController.issueBook);
router.get("/issues", adminController.getIssues);
router.get("/return", adminController.getReturnBook);
router.post("/return", validateReturn, adminController.returnBook);
router.get("/fines", adminController.getCollectFine);
router.post("/fine/add", validateFine, adminController.addFine);
router.get("/filter/issues", adminController.issueUserWise);
router.get("/filter/returns", adminController.returnUserWise);
router.get("/filter/fines", adminController.fineFilter);
module.exports = router;