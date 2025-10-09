// const express = require("express");
// const { userAuth } = require("../middleware/UserAuth");
// const { validateEditProfile } = require("../utils/Validation");
// const profileRouter = express.Router();

// profileRouter.get("/profileview", userAuth, async (req, res) => {
//   try {
//     res.status(200).json({
//       message: "Profile fetched successfully",
//       data: req.user,
//     });
//   } catch (err) {
//     res.status(400).json({ message: "Error fetching profile", error: err.message });
//   }
// });

// profileRouter.patch("/profileedit", userAuth, async (req, res) => {
//   try {
//     const isValid = validateEditProfile(req);
//     if (!isValid) throw new Error("Invalid profile data");

//     const loggedInUser = req.user;

//     const allowedFields = ["firstName", "lastName", "photoUrl", "about", "skills", "age", "gender"];
//     allowedFields.forEach((key) => {
//       if (req.body[key] !== undefined) {
//         loggedInUser[key] = req.body[key];
//       }
//     });

//     await loggedInUser.save();

//     res.status(200).json({
//       message: `${loggedInUser.firstName}, your profile was updated successfully!`,
//       data: loggedInUser,
//     });
//   } catch (err) {
//     res.status(400).json({ message: "Invalid Edit", error: err.message });
//   }
// });

// module.exports = profileRouter;

const express = require("express");
const profileRouter = express.Router();
const userAuth = require("../middleware/UserAuth");
const { validateEditProfile } = require("../utils/Validation");

// GET profile
profileRouter.get("/profileview", userAuth, async (req, res) => {
  try {
    const { password, ...userData } = req.user.toObject();
    res.status(200).json({ message: "Profile fetched successfully", data: userData });
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
});

// PATCH profile
profileRouter.patch("/profileedit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfile(req.body)) {
      return res.status(400).json({ message: "Invalid profile data" });
    }

    const user = req.user;
    const allowedFields = ["firstName", "lastName", "photoUrl", "about", "skills", "age", "gender"];
    allowedFields.forEach((key) => {
      if (req.body[key] !== undefined) user[key] = req.body[key];
    });

    await user.save();
    const { password, ...userData } = user.toObject();
    res.status(200).json({ message: `${user.firstName}, your profile was updated successfully!`, data: userData });
  } catch (err) {
    console.error("❌ Profile edit error:", err);
    res.status(400).json({ message: "Profile update failed", error: err.message });
  }
});

module.exports = profileRouter;
