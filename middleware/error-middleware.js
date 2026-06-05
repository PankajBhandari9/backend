class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const errorMiddleware = (error, req, res, next) => {
  const status = error.status || 500;
  const message = error.message || "Internal Server Error";
  res.status(status).json({
    message,
    error: true
  });
};

module.exports = { errorMiddleware, AppError };
