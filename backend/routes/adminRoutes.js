const express = require("express");
const router = express.Router();
const { createPlan, getPlans } = require("../controllers/adminController");

// This is what the frontend calls to show the cards
router.get("/plans", getPlans);

// This is what you use in Postman to create the plans
router.post("/plans", createPlan);

module.exports = router;
