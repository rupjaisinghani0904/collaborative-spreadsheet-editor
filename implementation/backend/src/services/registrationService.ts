import express from "express";
import { generateToken } from "./authService";
import { getUserByUsername, createUser, validatePassword } from "./userService";

const userRouter = express.Router();

// Registration endpoint
// Creates a new user in Redis and generates a JWT
userRouter.post("/register", async (req, res) => {
  const { username, password } = req.body;
  console.log(`Registered ${username}, ${password}`);
  try {
    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      res.status(400).json({ message: "Username already exists" });
    }
    const user = await createUser(username, password);
    const token = generateToken(user);
    res.status(201).json({ token });
  } catch (error) {
    res.status(500).json({ message: "Error registering user" });
  }
});

// Login endpoint
// Verifies the correct password was given and generates a JWT
userRouter.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await getUserByUsername(username);
    if (!user || !(await validatePassword(user, password))) {
      res.status(401).json({ message: "Invalid credentials" });
    }
    const token = generateToken(user);
    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: "Error logging in" });
  }
});

export default userRouter;
