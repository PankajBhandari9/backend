const { AppError } = require("../middleware/error-middleware");
const ExpenseModel = require("../models/expense-model");
const { v4: uuidv4, validate } = require("uuid");

const createExpense = async (req, res, next) => {
  const { title, amount, category, expense_date, note, user_id } = req.body;
  if (!title || !amount || !category || !user_id) {
    return next(new AppError(400, "Please Fill all the required Fields."));
  }

  if (!validate(user_id)) {
    return next(new AppError(400, "Not a valid User."));
  }

  if (user_id !== req.user.user_id && !req.user.is_admin) {
    return next(
      new AppError(401, "Sorry different user is not allowed to add category."),
    );
  }
  try {
    const expense = await new ExpenseModel({
      title,
      amount,
      category,
      expense_date,
      note,
      user_id,
    });
    const savedExpense = await expense.save();
    return res.status(201).json({
      message: "Expense added successfully",
      error: false,
    });
  } catch (error) {
    return next(new AppError(400, error.message));
  }
};

const getOneExpense = async (req, res, next) => {
  const expense_id = req.params.expense_id;
  const user_id = req.user.user_id;
  if (!validate(expense_id)) {
    return next(new AppError(400, "Not a valid Expense."));
  }

  try {
    const expenseOne = await ExpenseModel.findOne({ expense_id });
    if (!expenseOne) {
      return next(new AppError(403, "Sorry No expense found."));
    }
    if (user_id !== expenseOne.user_id && !req.user.is_admin) {
      return next(
        new AppError(
          401,
          "Sorry different user is not allowed to search this user's expense.",
        ),
      );
    }
    if (expenseOne) {
      const expense_details = {
        title: expenseOne.title,
        amount: expenseOne.amount,
        category: expenseOne.category,
        expense_date: expenseOne.expense_date,
        note: expenseOne.note,
        expense_id: expenseOne.expense_id,
      };
      return res.status(200).json({
        expense_details,
        message: "Expense Details found",
        error: false,
      });
    } else {
      return next(new AppError(400, "Sorry No expense Found"));
    }
  } catch (error) {
    return next(new AppError(500, "Internal Server Error"));
  }
};

const getExpenses = async (req, res, next) => {
  let { page, page_limit } = req.query;
  page = Number(page) - 1;
  page_limit = Number(page_limit);
  const user = req.user;
  try {
    // const expensesList = await ExpenseModel.find({ })
    const expensesList = await ExpenseModel.find(
      user.is_admin ? {} : { user_id: user.user_id },
    )
      .skip(page * page_limit)
      .limit(page_limit);

    if (expensesList.length) {
      return res
        .status(200)
        .json({ message: "Expenses List", expenses_list: expensesList, error: false });
    } else {
      return next(new AppError(404, "No Data Found."));
    }
  } catch (error) {
    
    return next(new AppError(400, error.message));
  }
};

const updateExpense = async (req, res, next) => {
  const { title, amount, category, expense_date, note } = req.body;
  const { expense_id } = req.params;

  try {
    const patchedExpense = await ExpenseModel.findOneAndUpdate(
      { expense_id },
      { title, amount, category, expense_date, note },
      { new: true, runValidators: true },
    );
    if (!patchedExpense) {
      return next(401, "Expense Not Found, Please Try Again Later.");
    }
    return res
      .status(201)
      .json({ message: "Expense Updated Successfully", error: false });
  } catch (error) {
    return next(new AppError(400, error.message));
  }
};

const deleteExpense = async (req, res, next) => {
  const { expense_id } = req.params;

  try {
    const expenseDeleted = await ExpenseModel.deleteOne({ expense_id });
    if (expenseDeleted.deletedCount) {
      return res
        .status(201)
        .json({ message: "Expense Deleted Successfully.", error: false });
    } else {
      return next(new AppError(404, "Expense Not Exists."));
    }
  } catch (error) {
    return next(new AppError(400, error.message));
  }
};

module.exports = {
  createExpense,
  getOneExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
