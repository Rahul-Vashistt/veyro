import mongoose, { Schema } from "mongoose";
import {
  categories,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
  type Transaction,
} from "../types/transaction.js";

const transactionSchema = new Schema<Transaction>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    category: {
      type: String,
      required: true,
      enum: [...categories.Income, ...categories.Expense],
      default: "Other",
    },

    paymentMethod: {
      type: String,
      required: true,
      enum: PAYMENT_METHODS,
      default: "Other",
    },

    transactionType: {
      type: String,
      required: true,
      enum: TRANSACTION_TYPES,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    transactionDate: {
      type: String,
      required: true,
    },
  },

  { timestamps: true },
);

transactionSchema.index({ user: 1, transactionDate: -1, createdAt: -1 });

const TransactionModel = mongoose.model<Transaction>(
  "Transaction",
  transactionSchema,
);

export default TransactionModel;
