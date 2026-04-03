import { ApiError } from "../utils/ApiError.js";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { compare, hash } from "bcrypt";

const prisma = new PrismaClient();
const maxAge = 3 * 24 * 60 * 60 * 1000;

const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Removed validatePhone since phone is not in our Prisma User schema

const createToken = (email, userId) => {
  return jwt.sign({ email, userId }, process.env.JWT_KEY || "default_secret", { expiresIn: maxAge });
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!password || !email) {
      throw new ApiError(400, "Password and Email are required");
    }

    if (!validateEmail(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    // Query Postgres using Prisma
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new ApiError(404, "User not found with provided credentials");
    }

    if (!user.isActive) {
      throw new ApiError(403, "User account is inactive");
    }

    // Checking hashed password
    const auth = await compare(password, user.password);
    if (!auth) {
      throw new ApiError(401, "Incorrect password");
    }

    const token = createToken(user.email, user.id);
    
    // Setting cookie (you will need cookie-parser in index.js)
    res.cookie("jwt", token, {
      maxAge,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "None",
    });

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role, // Viewer, Analyst, Admin mapping
      },
    });
  } catch (error) {
    console.log({ error });
    // Ensuring errors are passed effectively
    if (error instanceof ApiError) return next(error);
    throw new ApiError(500, "Internal Server Error");
  }
};

export const getUserInfo = async (req, res, next) => {
  try {
    // req.userId should be attached by an authMiddleware
    const userData = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!userData) {
      throw new ApiError(404, "User not found");
    }

    return res.status(200).json({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
    });
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    throw new ApiError(500, "Internal Server Error");
  }
};

export const logout = async (req, res, next) => {
  try {
    res.cookie("jwt", "", { 
        maxAge: 1, 
        secure: process.env.NODE_ENV === "production", 
        sameSite: "None" 
    });
    return res.status(200).send("User logged out successfully");
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    throw new ApiError(500, "Internal Server Error");
  }
};

// Helpful controller for adding the first Admin users / other users
export const signup = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    
    if (!email || !password) {
        throw new ApiError(400, "Email and Password are required");
    }

    if (!validateEmail(email)) {
        throw new ApiError(400, "Invalid email format");
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new ApiError(400, "User already exists");
    }

    const hashedPassword = await hash(password, 10);
    
    const user = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name,
            role: role || "VIEWER", 
        }
    });

    const token = createToken(user.email, user.id);
    res.cookie("jwt", token, {
      maxAge,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "None",
    });

    return res.status(201).json({
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        }
    });
  } catch(error) {
     console.log({ error });
     if (error instanceof ApiError) return next(error);
     throw new ApiError(500, "Internal Server Error");
  }
};
