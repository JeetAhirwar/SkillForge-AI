import express from "express";
import {
  bookmarkQuestion,
  bulkImport,
  createQuestion,
  deleteQuestion,
  exportBank,
  listBookmarks,
  listQuestions,
  questionRules,
  randomPractice,
  removeBookmark,
  updateQuestion,
  wrongPractice
} from "../controllers/questionBankController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get("/", protect, listQuestions);
router.get("/export", protect, authorize("teacher", "admin"), exportBank);
router.get("/practice/random", protect, authorize("student"), randomPractice);
router.get("/practice/wrong", protect, authorize("student"), wrongPractice);
router.get("/bookmarks", protect, authorize("student"), listBookmarks);
router.post("/", protect, authorize("teacher", "admin"), questionRules, validate, createQuestion);
router.post("/import", protect, authorize("teacher", "admin"), bulkImport);
router.put("/:id", protect, authorize("teacher", "admin"), questionRules, validate, updateQuestion);
router.delete("/:id", protect, authorize("teacher", "admin"), deleteQuestion);
router.post("/:id/bookmark", protect, authorize("student"), bookmarkQuestion);
router.delete("/:id/bookmark", protect, authorize("student"), removeBookmark);

export default router;
