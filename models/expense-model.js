const { v4: uuidv4 } = require("uuid");
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    expense_id: {
      type: String,
      default: () => uuidv4(),
    },
    user_id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      // enum: ['Food', 'Travel', 'Miscellaneous'],
      enum: {
        values: ["important", "food", "travel", "gadgets", "miscellaneous"],
        message: "Invalid Category",
      },
      required: true,
      trim: true,
    },
    expense_date: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

const ExpenseModel = mongoose.model("Expenses", expenseSchema);

module.exports = ExpenseModel;
