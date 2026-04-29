// Validation for registration input fields
exports.validateRegistration = (req, res, next) => {
const { name, email, password, phone, category } = req.body;
if (!name || !email || !password || !phone || !category) {
return res.status(400).send("All registration fields are required");
}
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
return res.status(400).send("Invalid email format");
}
const phoneRegex = /^[0-9]{10}$/;
if (!phoneRegex.test(phone)) {
return res.status(400).send("Phone number must be 10 digits");
}
const categories = ["student", "faculty", "other", "admin"];
if (!categories.includes(category)) {
return res.status(400).send("Invalid user category");
}
if (password.length < 6) {
return res.status(400).send("Password must be at least 6 characters");
}
next();
};
// Validation for new book entry/update
exports.validateBook = (req, res, next) => {
const { bookName, quantity, paymentDate, ratePerQuantity, paidBy } = req.body;
if (!bookName || !quantity || !paymentDate || !ratePerQuantity || !paidBy) {
return res.status(400).send("All book fields are required");
}
if (Number(quantity) < 0 || Number(ratePerQuantity) < 0) {
return res.status(400).send("Quantity and rate must be positive values");
}
next();
};
// Validation for book issue
exports.validateIssue = (req, res, next) => {
const { userId, bookId, issueDate } = req.body;
if (!userId || !bookId || !issueDate) {
return res.status(400).send("User, Book and Issue Date are required");
}
next();
};
// Validation for return book
exports.validateReturn = (req, res, next) => {
const { actualReturnDate } = req.body;
if (!actualReturnDate) {
return res.status(400).send("Actual return date is required");
}
next();
};
// Validation for fine collection
exports.validateFine = (req, res, next) => {
const { amount, collectedDate } = req.body;
if (!amount || !collectedDate) {
return res.status(400).send("Fine amount and collection date are required");
}
if (Number(amount) < 0) {
return res.status(400).send("Fine amount cannot be negative");
}
next();
};

