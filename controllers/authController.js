const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Render registration page
exports.getRegister = (req, res) => {
  res.render("register", { error: null });
};

// Handle user registration
exports.register = async (req, res) => {
  try {
    const { userId, name, email, password, phone, category } = req.body;

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.render("register", { error: "Email already exists" });
    }

    const existingUserId = await User.findOne({ userId });
    if (existingUserId) {
      return res.render("register", { error: "User ID already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const photo = req.file ? `/uploads/users/${req.file.filename}` : "";

    await User.create({
      userId,
      name,
      email,
      password: hashedPassword,
      phone,
      category,
      role: category === "admin" ? "admin" : category,
      photo
    });

    res.redirect("/auth/login");
  } catch (error) {
    res.render("register", { error: error.message });
  }
};

// Render login page
exports.getLogin = (req, res) => {
  res.render("login", { error: null });
};

// Handle login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render("login", { error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid email or password" });
    }

    req.session.user = {
      _id: user._id,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      category: user.category,
      photo: user.photo
    };

    if (user.role === "admin") {
      return res.redirect("/admin/dashboard");
    }

    return res.redirect("/user/dashboard");
  } catch (error) {
    return res.render("login", { error: error.message });
  }
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
};