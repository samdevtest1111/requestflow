const express = require("express");
const router = express.Router();
const { createPlan } = require("../controllers/adminController");

// In a real app, you'd add an isAdmin middleware here
router.post("/plans", createPlan);

module.exports = router;
