import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

interface JwtPayload {
  id: number;
  role: "attendee" | "organizer";
}

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
};