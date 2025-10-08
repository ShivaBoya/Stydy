const validator = require("validator");


const validateSignupData = (req) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || firstName.trim().length < 2) {
    throw new Error("First name must be at least 2 characters long");
  }

  if (!lastName || lastName.trim().length < 2) {
    throw new Error("Last name must be at least 2 characters long");
  }

  if (!email || !validator.isEmail(email)) {
    throw new Error("Please provide a valid email address");
  }

  if (!password) {
    throw new Error("Password is required");
  }

  if (
    !validator.isStrongPassword(password, {
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
  ) {
    throw new Error(
      "Password must be at least 8 characters long and include 1 uppercase, 1 lowercase, 1 number, and 1 special character"
    );
  }

  return true;
};


const validateEditProfile = (req) => {
  const allowedFields = ["firstName", "lastName", "profileSettings", "notificationPreferences"];
  const keys = Object.keys(req.body);

  const restrictedFields = ["email", "password", "_id", "createdAt", "updatedAt"];

  for (let key of keys) {
    if (restrictedFields.includes(key)) {
      throw new Error(`You cannot edit the field: ${key}`);
    }

    if (!allowedFields.includes(key)) {
      throw new Error(`Invalid field: ${key}`);
    }
  }

  return true;
};

module.exports = { validateSignupData, validateEditProfile };
