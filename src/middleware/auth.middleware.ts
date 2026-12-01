import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";
import type { AuthUser, UserRole } from "../types/auth.js";

const isValidRole = (role: unknown): role is UserRole => {
  return role === "attendee" || role === "organizer";
};

export const authenticate: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError("Authentication required", 401));
  }

  const authValue = authorization.trim();

  let token: string;

  if (/^Bearer\s/i.test(authValue)) {
    const parts = authValue.split(/\s+/);

    if (parts.length !== 2 || !parts[1]) {
      return next(new AppError("Invalid authorization format", 401));
    }

    token = parts[1];
  } else {
    token = authValue;
  }

  if (!token) {
    return next(new AppError("Authentication token is required", 401));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (typeof decoded === "string") {
      return next(new AppError("Invalid authentication token", 401));
    }

    if (
      typeof decoded.id !== "number" ||
      !Number.isInteger(decoded.id) ||
      !isValidRole(decoded.role)
    ) {
      return next(new AppError("Invalid authentication token", 401));
    }

    const user: AuthUser = {
      id: decoded.id,
      role: decoded.role,
    };

    req.user = user;

    next();
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }
};