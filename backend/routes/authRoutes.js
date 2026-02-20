const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

// FIXED: Removed curly braces because you exported it directly
const authenticate = require("../middleware/authMiddleware");

// Auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Protected route
router.get("/me", authenticate, (req, res) => {
  return res.json({ userId: req.user.id, role: req.user.role });
});

module.exports = router;
