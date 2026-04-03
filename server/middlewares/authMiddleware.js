import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      throw new ApiError(401, "You are not authenticated!");
    }

    const decoded = jwt.verify(token, process.env.JWT_KEY || "default_secret");
    
    // Attach userId to request for further operations
    req.userId = decoded.userId;

    // Fetch user to attach role
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { role: true, isActive: true }
    });

    if (!user || !user.isActive) {
      throw new ApiError(403, "User account is suspended or no longer exists");
    }

    req.userRole = user.role;
    next();
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    if (error.name === "TokenExpiredError") return next(new ApiError(401, "Token expired"));
    return next(new ApiError(403, "Token is not valid!"));
  }
};

// RBAC Authorization Middleware
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return next(new ApiError(401, "Role missing in request"));
    }
    
    if (!allowedRoles.includes(req.userRole)) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }
    
    next();
  };
};
