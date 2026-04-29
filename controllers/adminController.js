const Book = require("../models/Book");
const User = require("../models/User");
const Issue = require("../models/Issue");
const Fine = require("../models/Fine");
const { calculateDueDate } = require("../utils/dueDate");
const { calculateFine } = require("../utils/fineCalculator");

// Render admin dashboard with counts
exports.dashboard = async (req, res) => {
  const booksCount = await Book.countDocuments();
  const usersCount = await User.countDocuments({ role: { $ne: "admin" } });
  const activeIssues = await Issue.countDocuments({ status: "issued" });
  const finesCount = await Fine.countDocuments();

  res.render("dashboard", {
    title: "Admin Dashboard",
    stats: { booksCount, usersCount, activeIssues, finesCount }
  });
};

// Render add-book page
exports.getAddBook = (req, res) => {
  res.render("add-book", { error: null, editBook: null });
};

// Create a new book entry
exports.addBook = async (req, res) => {
  try {
    const {
      bookName,
      quantity,
      paymentDate,
      ratePerQuantity,
      paidBy,
      author,
      department
    } = req.body;

    const totalAmount = Number(quantity) * Number(ratePerQuantity);

    await Book.create({
      bookName,
      quantity: Number(quantity),
      availableQuantity: Number(quantity),
      paymentDate,
      ratePerQuantity: Number(ratePerQuantity),
      paidBy,
      totalAmount,
      author,
      department
    });

    res.redirect("/admin/books");
  } catch (error) {
    res.render("add-book", { error: error.message, editBook: null });
  }
};

// Render update form for a single book
exports.getEditBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.send("Book not found");

    res.render("add-book", { error: null, editBook: book });
  } catch (error) {
    res.send(error.message);
  }
};

// Update existing book details
exports.updateBook = async (req, res) => {
  try {
    const {
      bookName,
      quantity,
      paymentDate,
      ratePerQuantity,
      paidBy,
      author,
      department
    } = req.body;

    const book = await Book.findById(req.params.id);
    if (!book) return res.send("Book not found");

    const issuedCount = book.quantity - book.availableQuantity;
    const newQuantity = Number(quantity);

    if (newQuantity < issuedCount) {
      return res.send("Quantity cannot be less than already issued books");
    }

    book.bookName = bookName;
    book.quantity = newQuantity;
    book.availableQuantity = newQuantity - issuedCount;
    book.paymentDate = paymentDate;
    book.ratePerQuantity = Number(ratePerQuantity);
    book.paidBy = paidBy;
    book.totalAmount = Number(quantity) * Number(ratePerQuantity);
    book.author = author;
    book.department = department;

    await book.save();

    res.redirect("/admin/books");
  } catch (error) {
    res.send(error.message);
  }
};

// Get all book list
exports.getBooks = async (req, res) => {
  const books = await Book.find().sort({ createdAt: -1 });
  res.render("books", { books, title: "All Books" });
};

// Get a particular book details by book id
exports.getBookById = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.send("Book not found");
  res.json(book);
};

// Render issue page
exports.getIssueBook = async (req, res) => {
  const books = await Book.find({ availableQuantity: { $gt: 0 } });
  const users = await User.find({ role: { $ne: "admin" } });

  res.render("issue-book", { books, users, error: null });
};

// Issue a book to a user and calculate due date based on category
exports.issueBook = async (req, res) => {
  try {
    const { userId, bookId, issueDate } = req.body;

    const user = await User.findById(userId);
    const book = await Book.findById(bookId);

    if (!user || !book) {
      return res.send("User or Book not found");
    }

    if (book.availableQuantity <= 0) {
      return res.send("Book is not available");
    }

    const dueDate = calculateDueDate(issueDate, user.category);

    await Issue.create({
      issueDate,
      user: user._id,
      book: book._id,
      userCategory: user.category,
      bookReturnDate: dueDate,
      status: "issued"
    });

    book.availableQuantity -= 1;
    await book.save();

    res.redirect("/admin/issues");
  } catch (error) {
    res.send(error.message);
  }
};

// List all issues
exports.getIssues = async (req, res) => {
  const issues = await Issue.find()
    .populate("user")
    .populate("book")
    .sort({ createdAt: -1 });

  res.render("transactions", {
    issues,
    title: "All Issue / Return Transactions"
  });
};

// Render return book page
exports.getReturnBook = async (req, res) => {
  const issues = await Issue.find({ status: "issued" })
    .populate("user")
    .populate("book");

  res.render("return-book", { issues, error: null });
};

// Return a book, update quantity and auto calculate fine data
exports.returnBook = async (req, res) => {
  try {
    const { issueId, actualReturnDate } = req.body;

    const issue = await Issue.findById(issueId)
      .populate("user")
      .populate("book");

    if (!issue) return res.send("Issue record not found");

    issue.actualReturnDate = actualReturnDate;
    issue.status = "returned";
    await issue.save();

    const book = await Book.findById(issue.book._id);
    book.availableQuantity += 1;
    await book.save();

    const { lateDays, fineRate, totalFine } = calculateFine(
      issue.userCategory,
      issue.bookReturnDate,
      actualReturnDate
    );

    if (totalFine > 0) {
      await Fine.create({
        issue: issue._id,
        user: issue.user._id,
        amount: totalFine,
        lateDays,
        fineRate,
        collectedDate: new Date(),
        collectedBy: req.session.user.name,
        notes: "Auto created during return due to late submission"
      });
    }

    res.redirect("/admin/issues");
  } catch (error) {
    res.send(error.message);
  }
};

// Render collect fine page
exports.getCollectFine = async (req, res) => {
  const fines = await Fine.find()
    .populate("user")
    .populate({
      path: "issue",
      populate: { path: "book" }
    })
    .sort({ createdAt: -1 });

  res.render("collect-fine", { fines, error: null });
};

// Manual add/collect fine API
exports.addFine = async (req, res) => {
  try {
    const { issueId, amount, collectedDate, notes } = req.body;

    const issue = await Issue.findById(issueId).populate("user");
    if (!issue) return res.send("Issue record not found");

    await Fine.create({
      issue: issue._id,
      user: issue.user._id,
      amount: Number(amount),
      lateDays: 0,
      fineRate: 0,
      collectedDate,
      collectedBy: req.session.user.name,
      notes
    });

    res.redirect("/admin/fines");
  } catch (error) {
    res.send(error.message);
  }
};

// Filter book issues user-wise
exports.issueUserWise = async (req, res) => {
  const { userId } = req.query;

  const issues = await Issue.find({
    user: userId,
    status: "issued"
  })
    .populate("user")
    .populate("book");

  res.json(issues);
};

// Filter book return user-wise
exports.returnUserWise = async (req, res) => {
  const { userId } = req.query;

  const returns = await Issue.find({
    user: userId,
    status: "returned"
  })
    .populate("user")
    .populate("book");

  res.json(returns);
};

// Filter fine details date-wise or user-wise
exports.fineFilter = async (req, res) => {
  const { userId, from, to } = req.query;
  const query = {};

  if (userId) query.user = userId;

  if (from || to) {
    query.collectedDate = {};
    if (from) query.collectedDate.$gte = new Date(from);
    if (to) query.collectedDate.$lte = new Date(to);
  }

  const fines = await Fine.find(query)
    .populate("user")
    .populate({
      path: "issue",
      populate: { path: "book" }
    });

  res.json(fines);
};