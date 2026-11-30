import express from "express";
import {
  handleAddBudget,
  handleDeleteBudget,
  handleGetBudgets,
  handleUpdateBudget,
} from "../controllers/budget.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

export const budgetRouter = express.Router();

budgetRouter.use(checkAuth);

budgetRouter.route("/").get(handleGetBudgets).post(handleAddBudget);

budgetRouter
  .route("/:budgetId")
  .patch(handleUpdateBudget)
  .delete(handleDeleteBudget);
