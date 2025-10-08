const express = require("express");
const userAuth = require("../middleware/UserAuth");
const razorpayInstance = require("../utils/razorpay");
const Payment = require("../models/payment");
const User = require("../models/User");
const { membershipAmount } = require("../utils/constants");

const paymentRouter = express.Router();
paymentRouter.post("/paymentcreate", userAuth, async (req, res) => {
  try {
    // Safely get membershipType
    const membershipType = req.body?.membershipType;

    if (!membershipType) {
      return res.status(400).json({ error: "membershipType is required" });
    }

    const userId = req.user._id; // userAuth attaches user object

    const user = await User.findById(userId).select("username email");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!membershipAmount[membershipType]) {
      return res.status(400).json({ error: "Invalid membership type" });
    }

    const order = await razorpayInstance.orders.create({
      amount: membershipAmount[membershipType] * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        username: user.username,
        email: user.email,
        membershipType,
      },
    });

    const newPayment = new Payment({
      userId,
      orderId: order.id,
      status: order.status || "created",
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
    });

    const savedPayment = await newPayment.save();

    res.json({
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
      currency: order.currency,
      notes: order.notes,
      orderId: order.id,
      paymentRecordId: savedPayment._id,
    });
  } catch (err) {
    console.error("Error creating payment:", err);
    res.status(500).json({ error: "Payment creation failed" });
  }
});

module.exports = paymentRouter;
