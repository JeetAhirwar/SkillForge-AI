import express from "express";
import { generateMcqs } from "../controllers/aiController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.post("/generate-mcqs", protect, authorize("teacher", "admin"), generateMcqs);
export default router;
