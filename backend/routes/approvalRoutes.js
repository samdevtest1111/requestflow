const express = require("express");
const router = express.Router();
const {
  approveRequest,
  rejectRequest,
  getPendingRequests,
} = require("../controllers/approvalController");

const authenticate = require("../middleware/authMiddleware");

// Manager protected routes
router.get("/pending", authenticate, getPendingRequests);
router.patch("/approve/:requestId", authenticate, approveRequest);
router.patch("/reject/:requestId", authenticate, rejectRequest);

module.exports = router;
