import express from "express";
import { listCourseModules, listCourses, listSubjectCourses, listSubjects } from "../controllers/catalogController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/subjects", protect, listSubjects);
router.get("/subjects/:subjectSlug/courses", protect, listSubjectCourses);
router.get("/courses", protect, listCourses);
router.get("/courses/:courseCode/modules", protect, listCourseModules);

export default router;
