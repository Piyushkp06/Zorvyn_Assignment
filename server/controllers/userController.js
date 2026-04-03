import { PrismaClient } from "@prisma/client";
import { ApiError } from "../utils/ApiError.js";

const prisma = new PrismaClient();

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return res.status(200).json(users);
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    next(new ApiError(500, "Internal Server Error"));
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(isActive !== undefined && { isActive }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    return res.status(200).json({ user, message: "User updated successfully" });
  } catch (error) {
    console.log({ error });
    if (error.code === "P2025") {
      return next(new ApiError(404, "User not found"));
    }
    next(new ApiError(500, "Internal Server Error"));
  }
};
