const jwt = require("jsonwebtoken");
const { AppError } = require("./error-middleware");

const authMiddleware = async (req, res, next) => {
  try {
    if (req.headers.authorization) {
      const authToken = req.headers.authorization;
      if (!authToken) {
        return next(new AppError(401, "Unauthorise User."));
      }
      if (!authToken.startsWith("Bearer")) {
        return next(new AppError(403, "Invalid token format."));
      }
      const token = authToken.split(" ")[1];

      if (!token) {
        return next(new AppError(403, "Token Missing."));
      }

      const validUser = jwt.verify(token, process.env.SECRET_KEY);
      if (validUser) {
        req.user = validUser;
        return next();
      }
    } else {
      next(new AppError(401, "Unauthorize User."));
    }
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      next(new AppError(401, "Token Expired, Please Login in Again."));
    } else {
      next(new AppError(403, "Invalid Token"));
    }
  }
};

module.exports = authMiddleware;
