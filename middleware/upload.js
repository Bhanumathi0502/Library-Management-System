const multer = require("multer");
const path = require("path");
const fs = require("fs");
const uploadDir = path.join(__dirname, "..", "uploads", "users");
if (!fs.existsSync(uploadDir)) {
fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
destination: (req, file, cb) => {
cb(null, uploadDir);
},
filename: (req, file, cb) => {
const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g,
"-");
cb(null, uniqueName);
}
});
const fileFilter = (req, file, cb) => {
const allowed = [".jpg", ".jpeg", ".png"];
const ext = path.extname(file.originalname).toLowerCase();
if (!allowed.includes(ext)) {
return cb(new Error("Only JPG, JPEG, PNG files are allowed"));
}
cb(null, true);
};
module.exports = multer({ storage, fileFilter });