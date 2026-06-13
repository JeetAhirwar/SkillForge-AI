import express from "express";
import { createQuiz, getQuiz, listQuizzes, quizRules, reviewAttempt, submitAttempt } from "../controllers/quizController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();
router.get("/", protect, listQuizzes);
router.get("/attempts/:id/review", protect, authorize("student"), reviewAttempt);
router.get("/:id", protect, getQuiz);
router.post("/", protect, authorize("teacher", "admin"), quizRules, validate, createQuiz);
router.post("/:id/attempt", protect, authorize("student"), submitAttempt);
export default router;
