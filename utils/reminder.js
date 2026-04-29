const Issue = require("../models/Issue");

// Middleware to add one-day-before-return reminder message in session user dashboard
async function injectReminder(req, res, next) {
  try {
    res.locals.reminders = [];

    if (!req.session.user || req.session.user.role === "admin") {
      return next();
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const issues = await Issue.find({
      user: req.session.user._id,
      status: "issued"
    }).populate("book");

    const reminders = issues
      .filter((item) => {
        const due = new Date(item.bookReturnDate);
        due.setHours(0, 0, 0, 0);
        return due.getTime() === tomorrow.getTime();
      })
      .map(
        (item) =>
          `Reminder: "${item.book?.bookName}" should be returned tomorrow.`
      );

    res.locals.reminders = reminders;
    next();
  } catch (error) {
    next();
  }
}

module.exports = { injectReminder };