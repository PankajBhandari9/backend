const express = require("express");
const expenseRouter = express.Router();
const expenseController = require("../controllers/expense-controller");
const authMiddleware = require("../middleware/auth-middleware");

expenseRouter.post("/", authMiddleware ,expenseController.createExpense);

expenseRouter.patch("/:expense_id", authMiddleware ,expenseController.updateExpense);

expenseRouter.get("/" , authMiddleware, expenseController.getExpenses);

expenseRouter.get("/:expense_id", authMiddleware ,expenseController.getOneExpense);

expenseRouter.delete("/:expense_id", authMiddleware ,expenseController.deleteExpense);

module.exports = expenseRouter