import { Request, Response, NextFunction } from "express";

import * as authServices from "../services/auth.service";
import { AppError, successResponse } from "shared";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await authServices.register(req.body);

    successResponse(res, { user }, 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authServices.login(req.body);

    successResponse(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.header("x-user-id");

    if (!userId) throw new AppError(401, "Missing x-user-id header");

    const user = await authServices.getUser(userId);

    successResponse(res, {user});
  } catch (err) {
    next(err);
  }
}
