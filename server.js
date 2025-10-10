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

// ✅ CORS setup
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all localhost ports during development or the deployed frontend
      if (
        !origin || // for tools like Postman
        origin.startsWith("http://localhost:") || // any localhost port
        origin === "https://study-genie-ai-shiva-project.vercel.app/" // deployed frontend
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, // allow cookies
  })
);

// ✅ Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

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
