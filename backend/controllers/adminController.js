const prisma = require("../prismaClient");

const createPlan = async (req, res) => {
  const { name, price, duration } = req.body;
  try {
    const plan = await prisma.plan.create({
      data: {
        name,
        price: parseFloat(price),
        duration: parseInt(duration),
      },
    });
    res.status(201).json(plan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating plan" });
  }
};

module.exports = { createPlan };
