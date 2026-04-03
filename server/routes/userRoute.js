import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";
import { getAllUsers, updateUser } from "../controllers/userController.js";

const userRoutes = Router();

// Only ADMIN can manage users
userRoutes.get("/", verifyToken, authorizeRoles("ADMIN"), getAllUsers);
userRoutes.put("/:id", verifyToken, authorizeRoles("ADMIN"), updateUser);

export default userRoutes;
