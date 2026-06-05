const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/auth-controller");
const authMiddleware = require("../middleware/auth-middleware");

authRouter.post("/signup", authController.signup);

authRouter.post("/login", authController.login);

authRouter.post("/refresh-token", authController.refreshToken);

authRouter.get("/profile", authMiddleware ,authController.getProfile);

module.exports = authRouter;