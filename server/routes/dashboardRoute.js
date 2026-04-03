import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";
import { getDashboardSummary } from "../controllers/dashboardController.js";

const dashboardRoutes = Router();

// All roles can view the dashboard
dashboardRoutes.get("/", verifyToken, authorizeRoles("ADMIN", "ANALYST", "VIEWER"), getDashboardSummary);

export default dashboardRoutes;
