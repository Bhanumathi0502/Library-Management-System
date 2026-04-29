const mongoose = require("mongoose");
const bookSchema = new mongoose.Schema(
{
bookName: {
type: String,
required: true,
trim: true
},
quantity: {
type: Number,
required: true,
min: 0
},
availableQuantity: {
type: Number,
required: true,
min: 0
},
paymentDate: {
type: Date,
required: true
},
ratePerQuantity: {
type: Number,
required: true,
min: 0
},
paidBy: {
type: String,
required: true,
trim: true
},
totalAmount: {
type: Number,
required: true,
min: 0
},
author: {
type: String,
default: ""
},
department: {
type: String,
default: ""
}
},
{ timestamps: true }
);
module.exports = mongoose.model("Book", bookSchema);