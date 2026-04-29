const mongoose = require("mongoose");
const fineSchema = new mongoose.Schema(
{
issue: {
type: mongoose.Schema.Types.ObjectId,
ref: "Issue",
required: true
},
user: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
required: true
},
amount: {
type: Number,

required: true,
min: 0
},
lateDays: {
type: Number,
default: 0
},
fineRate: {
type: Number,
default: 0
},
collectedDate: {
type: Date,
required: true
},
collectedBy: {
type: String,
default: "admin"
},
notes: {
type: String,
default: ""
}
},
{ timestamps: true }
);
module.exports = mongoose.model("Fine", fineSchema);