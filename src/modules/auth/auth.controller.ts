import type { Request, Response } from "express";
import { signupSchema, loginSchema } from "./auth.validation.js";
import { signupUser, loginUser } from "./auth.service.js";

export const signup = async (req: Request, res: Response) => {
  const validation = signupSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  const user = await signupUser(validation.data);

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const login = async (req: Request, res: Response) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  const result = await loginUser(validation.data);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};