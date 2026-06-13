import express from "express";
import { bookmarkInterviewQuestion, listInterviewQuestions, markInterviewPracticed } from "../controllers/interviewController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, authorize("student"), listInterviewQuestions);
router.post("/:id/practice", protect, authorize("student"), markInterviewPracticed);
router.post("/:id/bookmark", protect, authorize("student"), bookmarkInterviewQuestion);

export default router;
