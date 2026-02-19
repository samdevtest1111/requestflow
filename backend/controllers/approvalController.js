const prisma = require("../prismaClient");

// Approve a request
const approveRequest = async (req, res) => {
  const { requestId } = req.params;
  const userRole = req.user.role;

  if (userRole !== "manager") {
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
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Reject a request
const rejectRequest = async (req, res) => {
  const { requestId } = req.params;
  const userRole = req.user.role;

  if (userRole !== "manager") {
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
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { approveRequest, rejectRequest };
