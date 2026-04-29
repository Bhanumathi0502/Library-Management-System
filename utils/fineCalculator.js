// Returns fine per day based on category rules from question paper
function getFineRate(category) {
if (category === "student") return 5;
if (category === "faculty") return 10;
return 15;
}
// Calculates late days and total fine based on due date and actual return date
function calculateFine(category, dueDate, actualReturnDate) {
const due = new Date(dueDate);
const actual = new Date(actualReturnDate);
// Normalize time part to avoid partial day issues
due.setHours(0, 0, 0, 0);
actual.setHours(0, 0, 0, 0);
let lateDays = 0;
if (actual > due) {
lateDays = Math.floor((actual - due) / (1000 * 60 * 60 * 24));
}
const fineRate = getFineRate(category);
const totalFine = lateDays * fineRate;
return { lateDays, fineRate, totalFine };
}
module.exports = { getFineRate, calculateFine };