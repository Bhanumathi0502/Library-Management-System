// Middleware to allow only logged-in users
exports.isAuthenticated = (req, res, next) => {
if (!req.session.user) {
return res.redirect("/login");
}
next();
};
