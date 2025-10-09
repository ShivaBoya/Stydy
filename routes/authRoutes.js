// routes/authRouter.js
const express = require("express");
const authRouter = express.Router();
const { validateSignupData } = require("../utils/Validation");
const User = require("../models/User");

// ----------------- SIGNUP -----------------
authRouter.post("/signup", async (req, res) => {
  try {
    // Validate input
    const isValid = validateSignupData(req);
    if (!isValid) throw new Error("Invalid signup data");

    const { firstName, lastName, email, password } = req.body;
    const emailClean = email.trim().toLowerCase();

    // Check if user exists
    const existingUser = await User.findOne({ email: emailClean });
    if (existingUser) throw new Error("Email already exists");

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email: emailClean,
      password: password.trim(),
    });

    const savedUser = await user.save();

    // Generate JWT token
    const token = savedUser.getJWT();

    // Set token in httpOnly cookie for deployed frontend
    res.cookie("token", token, {
      expires: new Date(Date.now() + 8 * 3600000), // 8 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // ✅ true on deployed HTTPS
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", // ✅ allow cross-site in production
    });

    res.status(201).json({ message: "User registered successfully", data: savedUser });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ----------------- LOGIN -----------------
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new Error("Email and password are required");

    const emailClean = email.trim().toLowerCase();
    const passwordClean = password.trim();

    const user = await User.findOne({ email: emailClean });
    if (!user) throw new Error("Invalid credentials");

    const isPasswordValid = await user.matchPassword(passwordClean);
    if (!isPasswordValid) throw new Error("Invalid credentials");

    const token = user.getJWT();

    // ✅ Set cookie for deployed frontend
    res.cookie("token", token, {
      expires: new Date(Date.now() + 8 * 3600000), // 8 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({ message: "Login successful", data: user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ----------------- LOGOUT -----------------
authRouter.post("/logout", (req, res) => {
  res.cookie("token", "", {
    expires: new Date(0),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.status(200).json({ message: "Logout successful" });
});

module.exports = authRouter;
