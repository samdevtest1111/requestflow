const prisma = require("../prismaClient");

const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany();
    res.status(200).json({ plans });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const subscribePlan = async (req, res) => {
  const userId = req.user.id;
  const { planId } = req.body;

  try {
    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    // Calculate expiry: Today + duration from DB
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + (plan.duration || 30));

    const subscription = await prisma.userSubscription.create({
      data: {
        userId,
        planId,
        status: "active",
        endDate: endDate,
      },
    });
    res.status(201).json({ message: "Subscribed successfully", subscription });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserSubscription = async (req, res) => {
  const userId = req.user.id;
  try {
    const subscription = await prisma.userSubscription.findFirst({
      where: { userId, status: "active" },
      include: { plan: true },
      orderBy: { startDate: "desc" },
    });
    res.status(200).json({ subscription });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getPlans, subscribePlan, getUserSubscription };
