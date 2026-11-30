import express from "express";
import { checkAuth } from "../middlewares/auth.middleware.js";
import {
  handleDeleteMyData,
  handleGetMe,
  handleUpdateMe,
} from "../controllers/user.controller.js";

export const userRouter = express.Router();

userRouter.use(checkAuth);

userRouter.route("/me").get(handleGetMe).patch(handleUpdateMe);

userRouter.route("/data").delete(handleDeleteMyData);
