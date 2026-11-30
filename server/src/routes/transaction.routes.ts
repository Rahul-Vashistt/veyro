import express from "express";
import {
  handleAddTransaction,
  handleDeleteOneTransaction,
  handleDeleteTransactions,
  handleGetAllTransactions,
  handleUpdateTransaction,
} from "../controllers/transaction.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

export const transactionRouter = express.Router();

transactionRouter.use(checkAuth);

transactionRouter
  .route("/")
  .post(handleAddTransaction)
  .get(handleGetAllTransactions)
  .delete(handleDeleteTransactions)

transactionRouter
  .route("/:transactionId")
  .patch(handleUpdateTransaction)
  .delete(handleDeleteOneTransaction);
