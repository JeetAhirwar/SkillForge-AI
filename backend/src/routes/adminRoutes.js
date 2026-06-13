import express from "express";
import {
  adminDashboard,
  adminQuestions,
  adminQuizzes,
  approveTeacher,
  batches,
  categories,
  createBatch,
  createCategory,
  deleteUser,
  updateUserRole,
  updateUserStatus,
  users
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("admin"), adminDashboard);
router.get("/users", protect, authorize("admin"), users);
router.patch("/users/:id/role", protect, authorize("admin"), updateUserRole);
router.patch("/users/:id/status", protect, authorize("admin"), updateUserStatus);
router.delete("/users/:id", protect, authorize("admin"), deleteUser);
router.patch("/teachers/:id/approve", protect, authorize("admin"), approveTeacher);
router.get("/categories", protect, categories);
router.post("/categories", protect, authorize("admin"), createCategory);
router.get("/quizzes", protect, authorize("admin"), adminQuizzes);
router.get("/questions", protect, authorize("admin"), adminQuestions);
router.get("/batches", protect, authorize("admin", "institute"), batches);
router.post("/batches", protect, authorize("institute"), createBatch);
export default router;
