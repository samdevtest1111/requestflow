const express = require("express");
const router = express.Router();
const {
  getPlans,
  subscribePlan,
  getUserSubscription,
} = require("../controllers/paymentController");

// FIXED: Removed curly braces to match your middleware export
const authenticate = require("../middleware/authMiddleware");

// Protected routes
router.get("/plans", authenticate, getPlans);
router.post("/subscribe", authenticate, subscribePlan);
router.get("/me", authenticate, getUserSubscription);

module.exports = router;
