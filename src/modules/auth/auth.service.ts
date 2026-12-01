import bcrypt from "bcrypt";
import { pool } from "../../config/db.js";
import { generateToken } from "../../utils/jwt.js";
import { AppError } from "../../utils/app-error.js";

interface SignupData {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

interface LoginData {
  email: string;
  password: string;
}

export const signupUser = async (data: SignupData) => {
  const { name, email, password, role } = data;

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail]
  );

 if (existingUser.rows.length > 0) {
  throw new AppError("Email already registered", 409);
}

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, normalizedEmail, hashedPassword, role]
    );

    return result.rows[0];
  } catch (error: unknown) {
   if (
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "23505"
) {
  throw new AppError("Email already registered", 409);
}

    throw error;
  }
};

export const loginUser = async (data: LoginData) => {
  const normalizedEmail = data.email.toLowerCase().trim();

  const result = await pool.query(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

 if (!user) {
  throw new AppError("Invalid email or password", 401);
}

  const isPasswordMatched = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw Object.assign(
      new Error("Invalid email or password"),
      { statusCode: 401 }
    );
  }

  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};