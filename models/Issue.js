const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    issueDate: {
      type: Date,
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true
    },

    userCategory: {
      type: String,
      enum: ["student", "faculty", "other"],
      required: true
    },

    bookReturnDate: {
      type: Date,
      required: true
    },

    actualReturnDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["issued", "returned"],
      default: "issued"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);