import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";
import {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} from "../controllers/recordController.js";

const recordRoutes = Router();

// viewers can only read summaries (dashboard), analysts can view individual records too
recordRoutes.get("/", verifyToken, authorizeRoles("ADMIN", "ANALYST"), getRecords);
recordRoutes.get("/:id", verifyToken, authorizeRoles("ADMIN", "ANALYST"), getRecordById);

// Only admins can modify records
recordRoutes.post("/", verifyToken, authorizeRoles("ADMIN"), createRecord);
recordRoutes.put("/:id", verifyToken, authorizeRoles("ADMIN"), updateRecord);
recordRoutes.delete("/:id", verifyToken, authorizeRoles("ADMIN"), deleteRecord);

export default recordRoutes;
