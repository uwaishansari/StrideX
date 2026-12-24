import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Helper to create token
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// @desc    Register user
// @route   POST /api/user/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check if exists
    const exists = await User.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    // Validate inputs
    if (!name || !email || !phone || !password) {
      return res.json({ success: false, message: "Please enter all fields" });
    }

    if (name.trim().length < 2) {
      return res.json({ success: false, message: "Name must be at least 2 characters long" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.json({ success: false, message: "Please enter a valid email address" });
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone.trim())) {
      return res.json({ success: false, message: "Please enter a valid 10-digit phone number" });
    }

    if (password.length < 8) {
      return res.json({ success: false, message: "Password must be at least 8 characters" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    const user = await newUser.save();
    const token = createToken(user._id);

    res.json({
      success: true,
      token,
      user: { name: user.name, email: user.email, phone: user.phone },
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    User Login
// @route   POST /api/user/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User doesn't exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = createToken(user._id);
    res.json({
      success: true,
      token,
      user: { name: user.name, email: user.email, phone: user.phone || "" },
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Admin Login
// @route   POST /api/user/admin
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1d" });
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid Admin Credentials" });
    }
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    List all users (Admin only)
// @route   GET /api/user/list
export const listUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json({ success: true, users });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Delete user (Admin only)
// @route   POST /api/user/delete
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    if (user.email === process.env.ADMIN_EMAIL) {
      return res.json({ success: false, message: "Cannot delete Administrator account" });
    }

    await User.findByIdAndDelete(userId);
    res.json({
      success: true,
      message: "User account deleted successfully"
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Reset a user's password (Admin only — passwords remain bcrypt-hashed)
// @route   POST /api/user/admin-reset-password
export const adminResetPassword = async (req, res) => {
  try {
    const { userId, newPassword } = req.body;

    if (!userId || !newPassword) {
      return res.status(400).json({ success: false, message: "User ID and new password are required" });
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "New password must be at least 8 characters" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.email === process.env.ADMIN_EMAIL) {
      return res.status(403).json({ success: false, message: "Cannot reset Administrator password from user management" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({
      success: true,
      message: `Password updated successfully for ${user.name}`,
    });
  } catch (error) {
    console.error("Admin Reset Password Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update User Profile (authenticated)
// @route   POST /api/user/update-profile
export const updateUserProfile = async (req, res) => {
  try {
    const { userId, name, phone, password } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    if (name) {
      if (name.trim().length < 2) {
        return res.json({ success: false, message: "Name must be at least 2 characters long" });
      }
      user.name = name;
    }

    if (phone) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone.trim())) {
        return res.json({ success: false, message: "Please enter a valid 10-digit phone number" });
      }
      user.phone = phone.trim();
    }

    if (password) {
      if (password.length < 8) {
        return res.json({ success: false, message: "Password must be at least 8 characters" });
      }
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.json({
      success: true,
      message: "Profile settings updated successfully!",
      user: { name: user.name, email: user.email, phone: user.phone || "" }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
