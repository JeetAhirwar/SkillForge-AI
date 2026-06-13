import express from "express";
import {
  createTeacherQuestion,
  createTeacherQuestionRules,
  createTeacherQuiz,
  createTeacherQuizRules,
  deleteTeacherQuestion,
  deleteTeacherQuiz,
  teacherDashboard,
  updateTeacherQuestion,
  updateTeacherQuestionRules,
  updateTeacherQuiz,
  updateTeacherQuizRules
} from "../controllers/teacherController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect, authorize("teacher", "admin"));

router.get("/dashboard", teacherDashboard);
router.post("/quizzes", createTeacherQuizRules, validate, createTeacherQuiz);
router.put("/quizzes/:id", updateTeacherQuizRules, validate, updateTeacherQuiz);
router.delete("/quizzes/:id", deleteTeacherQuiz);
router.post("/questions", createTeacherQuestionRules, validate, createTeacherQuestion);
router.put("/questions/:id", updateTeacherQuestionRules, validate, updateTeacherQuestion);
router.delete("/questions/:id", deleteTeacherQuestion);

export default router;
