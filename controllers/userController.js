const User = require("../models/User");
const Book = require("../models/Book");
const Issue = require("../models/Issue");

// User dashboard showing available books and reminders
exports.dashboard = async (req, res) => {
  const books = await Book.find({ availableQuantity: { $gt: 0 } }).sort({
    createdAt: -1
  });

  res.render("dashboard", {
    title: "User Dashboard",
    stats: null,
    books
  });
};

// View logged-in user profile with photo
exports.viewProfile = async (req, res) => {
  const user = await User.findById(req.session.user._id);
  res.render("profile", { user, error: null });
};

// Edit profile page submit handler
exports.editProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.session.user._id);

    if (!user) return res.send("User not found");

    user.name = name;
    user.phone = phone;

    if (req.file) {
      user.photo = `/uploads/users/${req.file.filename}`;
    }

    await user.save();

    req.session.user.name = user.name;
    req.session.user.photo = user.photo;

    res.redirect("/user/profile");
  } catch (error) {
    res.send(error.message);
  }
};

// View individual book borrow/return transactions date-wise
exports.transactions = async (req, res) => {
  const { from, to } = req.query;
  const query = { user: req.session.user._id };

  if (from || to) {
    query.issueDate = {};
    if (from) query.issueDate.$gte = new Date(from);
    if (to) query.issueDate.$lte = new Date(to);
  }

  const issues = await Issue.find(query)
    .populate("book")
    .sort({ createdAt: -1 });

  res.render("transactions", { issues, title: "My Transactions" });
};

// API for available books at home screen after login
exports.availableBooks = async (req, res) => {
  const books = await Book.find({ availableQuantity: { $gt: 0 } });
  res.json(books);
};