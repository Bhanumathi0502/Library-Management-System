const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const methodOverride = require("method-override");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { injectReminder } = require("./utils/reminder");

// Load environment variables from .env file
dotenv.config();

// Connect MongoDB database
connectDB();

const app = express();

// Middlewares for form handling and json api handling
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(morgan("dev"));

// Static folders for css and uploaded images
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// EJS template engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "campuslibrarysecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URL
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

// Make current user available to all EJS pages
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

// Reminder middleware to show reminder one day before due date
app.use(injectReminder);

// Routes
app.use("/", require("./routes/viewRoutes"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/user", require("./routes/userRoutes"));

// Global 404 handler
app.use((req, res) => {
  res.status(404).send("Page not found");
});

// Server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});