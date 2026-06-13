import express from "express";
import { generateFromPdf, generateFromText, generateMcqs, saveGeneratedQuestions } from "../controllers/aiController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, authorize("teacher", "admin", "institute"));
router.post("/generate-mcqs", generateMcqs);
router.post("/generate-from-text", generateFromText);
router.post("/generate-from-pdf", generateFromPdf);
router.post("/save-generated-questions", saveGeneratedQuestions);
export default router;
