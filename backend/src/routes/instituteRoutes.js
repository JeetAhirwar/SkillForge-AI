import express from "express";
import {
  addBatchStudents,
  addBatchTeachers,
  assignmentRules,
  batchAnalytics,
  batchRules,
  createAssignment,
  createBatch,
  deleteBatch,
  getBatch,
  instituteDashboard,
  listAssignments,
  listBatches,
  updateBatch,
  updateBatchRules
} from "../controllers/instituteController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect, authorize("institute", "admin", "teacher", "student"));

router.get("/dashboard", authorize("institute", "admin", "teacher"), instituteDashboard);
router.post("/batches", authorize("institute", "admin"), batchRules, validate, createBatch);
router.get("/batches", authorize("institute", "admin", "teacher", "student"), listBatches);
router.get("/batches/:id", getBatch);
router.put("/batches/:id", authorize("institute", "admin"), updateBatchRules, validate, updateBatch);
router.delete("/batches/:id", authorize("institute", "admin"), deleteBatch);
router.post("/batches/:id/students", authorize("institute", "admin"), addBatchStudents);
router.post("/batches/:id/teachers", authorize("institute", "admin"), addBatchTeachers);
router.post("/assignments", authorize("institute", "admin", "teacher"), assignmentRules, validate, createAssignment);
router.get("/assignments", listAssignments);
router.get("/batches/:id/analytics", batchAnalytics);

export default router;
