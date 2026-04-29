const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
{
userId: {
type: String,
required: true,
unique: true,
trim: true
},
name: {
type: String,
required: true,
trim: true
},
email: {
type: String,
required: true,
unique: true,
trim: true,
lowercase: true
},
password: {
type: String,
required: true
},
phone: {
type: String,
required: true
},
category: {
type: String,
enum: ["student", "faculty", "other", "admin"],
required: true
},
role: {
type: String,
enum: ["admin", "student", "faculty", "other"],
required: true
},
photo: {
type: String,
default: ""
}
},
{ timestamps: true }
);
module.exports = mongoose.model("User", userSchema);
