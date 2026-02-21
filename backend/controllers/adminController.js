const prisma = require("../prismaClient");

const createPlan = async (req, res) => {
  const { name, price, duration } = req.body;

  console.log("Backend received plan data:", req.body);

  try {
    const plan = await prisma.plan.create({
      data: {
        name,
        price: parseFloat(price),
        duration: parseInt(duration),
      },
    });
    console.log("Plan created successfully:", plan.id);
    return res.status(201).json(plan);
  } catch (err) {
    console.error("Prisma Error:", err);
    return res
      .status(500)
      .json({ message: "Error creating plan", error: err.message });
  }
};

const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany();
    return res.status(200).json(plans);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching plans" });
  }
};

module.exports = { createPlan, getPlans };
