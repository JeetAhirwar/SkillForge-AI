import express from "express";
import { completeRevision, listRevisions, listWrongQuestions, markWrongQuestionMastered } from "../controllers/revisionController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/", protect, authorize("student"), listRevisions);
router.get("/wrong-questions", protect, authorize("student"), listWrongQuestions);
router.patch("/:id/complete", protect, authorize("student"), completeRevision);
router.patch("/:id/mastered", protect, authorize("student"), markWrongQuestionMastered);
export default router;
