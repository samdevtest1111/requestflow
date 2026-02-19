const express = require("express");
const router = express.Router();
const {
  approveRequest,
  rejectRequest,
} = require("../controllers/approvalController");
const { authenticate } = require("../middleware/authMiddleware");

// Manager protected routes
router.patch("/approve/:requestId", authenticate, approveRequest);
router.patch("/reject/:requestId", authenticate, rejectRequest);

module.exports = router;
