const jwt = require("jsonwebtoken");
const User = require("../models/User");

const userAuth = async (req, res, next) => {
  try {
    // Extract token from cookies only
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: "Please login to access this resource" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "DEV_SECRET_KEY");

    // Find user in DB (exclude password)
    const user = await User.findById(decoded._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Attach user info to request
    req.user = user;

    // Attach payment details if present
    req.paymentDetails = req.body?.paymentDetails || null;

    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    res.status(401).json({ message: "Invalid or expired token", error: err.message });
  }
};

module.exports = userAuth;
