const prisma = require("../prismaClient");

const checkSubscription = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const subscription = await prisma.userSubscription.findFirst({
      where: {
        userId: userId,
        status: "active",
        endDate: { gte: new Date() }, // Expiry date must be Greater Than or Equal to Now
      },
    });

    if (!subscription) {
      return res.status(403).json({
        message:
          "Access Denied: You need an active subscription to perform this action.",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Error verifying subscription" });
  }
};

module.exports = checkSubscription;
