const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/Database.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Routes
const authRoutes = require("./routes/authRoutes.js");
const profileRouter = require("./routes/profileRouter.js");
const syllabusRouter = require("./routes/syllabusRotes.js");
const studyPlanRouter = require("./routes/studyPlan.js");
const paymentRouter = require("./routes/payment.js");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5175",
  "https://your-frontend-deployed-url.com"
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);


// ✅ Body parsing
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(cookieParser()); // Parse cookies

// ✅ API Routes
app.use("/", authRoutes);
app.use("/", profileRouter);
app.use("/", syllabusRouter);
app.use("/", studyPlanRouter);
app.use("/", paymentRouter);

// ✅ Default route
app.get("/", (req, res) => res.send("API is running..."));

// ✅ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
