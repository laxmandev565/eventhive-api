import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/app-error.js";

export const globalErrorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next
) => {
  console.error("Error:", error);

  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    error instanceof AppError
      ? error.statusCode
      : typeof error.statusCode === "number"
        ? error.statusCode
        : 500;

  const message =
    statusCode < 500
      ? error.message
      : "Internal Server Error";
      

  return res.status(statusCode).json({
    success: false,
    message,
  });
};