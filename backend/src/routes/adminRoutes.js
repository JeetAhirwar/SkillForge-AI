import express from "express";
import { adminQuizzes, approveTeacher, batches, categories, createBatch, createCategory, users } from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/users", protect, authorize("admin", "institute"), users);
router.patch("/teachers/:id/approve", protect, authorize("admin"), approveTeacher);
router.get("/categories", protect, categories);
router.post("/categories", protect, authorize("admin"), createCategory);
router.get("/quizzes", protect, authorize("admin", "teacher"), adminQuizzes);
router.get("/batches", protect, authorize("admin", "institute"), batches);
router.post("/batches", protect, authorize("institute"), createBatch);
export default router;
