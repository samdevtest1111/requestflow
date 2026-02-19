const prisma = require("../prismaClient");

// Get all available plans
const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany();
    res.status(200).json({ plans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Subscribe user to a plan
const subscribePlan = async (req, res) => {
  const userId = req.user.id;
  const { planId } = req.body;

  try {
    const subscription = await prisma.userSubscription.create({
      data: { userId, planId, status: "active" },
    });
    res.status(201).json({ message: "Subscribed successfully", subscription });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get user's subscription
const getUserSubscription = async (req, res) => {
  const userId = req.user.id;
  try {
    const subscription = await prisma.userSubscription.findFirst({
      where: { userId },
      include: { plan: true },
    });
    res.status(200).json({ subscription });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getPlans, subscribePlan, getUserSubscription };
