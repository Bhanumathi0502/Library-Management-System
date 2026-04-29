// Returns number of allowed days based on user category
function getBorrowDays(category) {
if (category === "student") return 15;
if (category === "faculty") return 30;
return 10;
}
// Calculate due date based on issue date and category
function calculateDueDate(issueDate, category) {
const dueDate = new Date(issueDate);
dueDate.setDate(dueDate.getDate() + getBorrowDays(category));
return dueDate;
}
module.exports = { getBorrowDays, calculateDueDate };
