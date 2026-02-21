const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
  getMe, // Import the new function
} = require("../controllers/authController");

const authenticate = require("../middleware/authMiddleware");

// Auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Updated Protected route to call the getMe controller
router.get("/me", authenticate, getMe);

module.exports = router;
