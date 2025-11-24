import jwt, { TokenExpiredError } from "jsonwebtoken";
import { User } from "../models/user";

const JWT_SECRET = process.env.JWT_SECRET || "secretkey120";

// Generates a JWT for a user
export const generateToken = (user: User): string => {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Verifies a JWT is valid
export const verifyToken = (
  token: string
): { id: string; username: string } | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: string; username: string };
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      console.log(error);
    }
    return null;
  }
};
