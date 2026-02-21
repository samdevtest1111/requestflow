const express = require("express");
const router = express.Router();

// MATCH THESE NAMES TO YOUR CONTROLLER
const {
  submitRequest,
  getUserRequests,
} = require("../controllers/requestController");

const authenticate = require("../middleware/authMiddleware");
const checkSubscription = require("../middleware/checkSubscription");

// 1. Get logged-in user's requests
router.get("/", authenticate, getUserRequests);

// 2. Create a request (Protected by the Payment Wall)
router.post("/", authenticate, checkSubscription, submitRequest);

module.exports = router;
