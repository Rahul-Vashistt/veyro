import mongoose, { Schema } from "mongoose";
import { categories } from "../types/transaction.js";
import type { Budget } from "../types/budget.js";

const budgetSchema = new Schema<Budget>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    category: {
      type: String,
      required: true,
      enum: categories.Expense,
    },

    limit: {
      type: Number,
      required: true,
      min: 0.01,
    },
  },
  { timestamps: true },
);

budgetSchema.index({ user: 1, category: 1 }, { unique: true });

const BudgetModel = mongoose.model<Budget>("Budget", budgetSchema);

export default BudgetModel;
