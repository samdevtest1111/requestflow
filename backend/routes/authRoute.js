const express = require("express");
const router = express.Router();
const NextAuth = require("next-auth").default;
const GoogleProvider = require("next-auth/providers/google");
const prisma = require("../prismaClient");

router.use("/auth", (req, res) =>
  NextAuth(req, res, {
    providers: [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      }),
    ],
    adapter: undefined, // Add Prisma adapter if used
    secret: process.env.NEXTAUTH_SECRET,
    session: {
      strategy: "jwt",
    },
  }),
);

module.exports = router;
