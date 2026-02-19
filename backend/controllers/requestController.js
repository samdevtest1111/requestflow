const prisma = require("../prismaClient");

// Submit a new request
const submitRequest = async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.id;

  try {
    const request = await prisma.request.create({
      data: {
        title,
        description,
        status: "pending",
        userId,
      },
    });

    res.status(201).json({ message: "Request submitted", request });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all requests of the logged-in user
const getUserRequests = async (req, res) => {
  const userId = req.user.id;
  try {
    const requests = await prisma.request.findMany({ where: { userId } });
    res.status(200).json({ requests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { submitRequest, getUserRequests };
