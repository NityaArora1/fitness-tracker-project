import User from "../models/User.js";

/**
 * @desc    Register new user (trainer or member)
 * @route   POST /api/auth/signup
 * @access  Public
 */
export const signup = async (req, res) => {
  try {
    const {
      firebaseUID,
      name,
      email,
      role,
      location,
      description,
      goals,
      height,
      weight,
      bmi,
    } = req.body;

    // 1️⃣ check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    // 2️⃣ create new user (unapproved by default)
    const newUser = new User({
      firebaseUID,
      name,
      email,
      role,
      location,
      description,
      goals,
      height,
      weight,
      bmi,
      approved: false, // admin must approve
    });

    await newUser.save();
    res
      .status(201)
      .json({
        message: "Signup successful, awaiting admin approval",
        user: newUser,
      });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error during signup" });
  }
};

/**
 * @desc    Get all users (for testing)
 * @route   GET /api/auth/users
 * @access  Admin
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
