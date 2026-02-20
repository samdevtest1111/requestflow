const prisma = require("../prismaClient");

// Get all pending requests (For Managers)
const getPendingRequests = async (req, res) => {
  if (req.user.role !== "manager") {
    return res
      .status(403)
      .json({ message: "Only managers can view pending requests" });
  }

  try {
    const requests = await prisma.request.findMany({
      where: { status: "pending" },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ requests });
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Approve a request
const approveRequest = async (req, res) => {
  const { requestId } = req.params;
  if (req.user.role !== "manager") {
    return res
      .status(403)
      .json({ message: "Only managers can approve requests" });
  }

  try {
    const request = await prisma.request.update({
      where: { id: requestId },
      data: { status: "approved" },
    });
    res.status(200).json({ message: "Request approved", request });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Reject a request
const rejectRequest = async (req, res) => {
  const { requestId } = req.params;
  if (req.user.role !== "manager") {
    return res
      .status(403)
      .json({ message: "Only managers can reject requests" });
  }

  try {
    const request = await prisma.request.update({
      where: { id: requestId },
      data: { status: "rejected" },
    });
    res.status(200).json({ message: "Request rejected", request });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { approveRequest, rejectRequest, getPendingRequests };
