const prisma = require("../prismaClient");
const { requestSchema } = require("../validators/requestValidator");

// 1. Submit a new request (Employee)
const submitRequest = async (req, res) => {
  try {
    // Safety check: Is the user actually logged in?
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized: No user found" });
    }

    // Validate the incoming data
    const validation = requestSchema.safeParse(req.body);

    if (!validation.success) {
      // Use double optional chaining to prevent the "reading 0" crash
      const errorMessage =
        validation.error?.errors?.[0]?.message || "Validation failed";
      return res.status(400).json({ message: errorMessage });
    }

    const { title, description } = validation.data;

    // Support both 'id' and 'userId' naming conventions from middleware
    const currentUserId = req.user.id || req.user.userId;

    if (!currentUserId) {
      return res
        .status(400)
        .json({ message: "User ID is missing from session" });
    }

    const request = await prisma.request.create({
      data: {
        title,
        description,
        status: "pending",
        userId: currentUserId,
      },
    });

    return res.status(201).json({
      message: "Request submitted successfully",
      request,
    });
  } catch (err) {
    console.error("CRITICAL SUBMISSION ERROR:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// 2. Get requests for the logged-in User
const getUserRequests = async (req, res) => {
  try {
    const currentUserId = req.user?.id || req.user?.userId;

    const requests = await prisma.request.findMany({
      where: { userId: currentUserId },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ requests });
  } catch (err) {
    res.status(500).json({ message: "Could not retrieve requests" });
  }
};

// 3. Get ALL requests (Manager Only - with Names)
const getAllRequests = async (req, res) => {
  try {
    const requests = await prisma.request.findMany({
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ requests });
  } catch (err) {
    console.error("Manager Fetch Error:", err);
    res.status(500).json({ message: "Error fetching manager data" });
  }
};

module.exports = { submitRequest, getUserRequests, getAllRequests };
