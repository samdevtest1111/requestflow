const express = require("express");
const router = express.Router();
const {
  submitRequest,
  getUserRequests,
} = require("../controllers/requestController");

// FIXED: Removed { } because authMiddleware is a direct export
const authenticate = require("../middleware/authMiddleware");

// Protected routes
router.post("/", authenticate, submitRequest);
router.get("/", authenticate, getUserRequests);

module.exports = router;
