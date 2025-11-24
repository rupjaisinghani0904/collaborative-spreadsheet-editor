import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import redisClient from "../config/redis";
import { User } from "../models/user";

// Saves a user as a JSON string in Redis with their password hashed for security
export const createUser = async (
  username: string,
  password: string
): Promise<User> => {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user: User = {
    id: uuidv4(),
    username,
    password: hashedPassword,
  };
  await redisClient.set(`user:${user.username}`, JSON.stringify(user));
  await redisClient.sadd("usernames", username);
  return user;
};

// Gets a users profile from Redis
export const getUserByUsername = async (
  username: string
): Promise<User | null> => {
  const userIds = await redisClient.smembers("usernames");
  for (const id of userIds) {
    const userData = await redisClient.get(`user:${username}`);
    if (userData) {
      const user: User = JSON.parse(userData);
      if (user.username === username) {
        return user;
      }
    }
  }
  return null;
};

// Checks that a given password's hash matches the hashed password for a user
export const validatePassword = async (
  user: User,
  password: string
): Promise<boolean> => {
  return bcrypt.compare(password, user.password);
};
