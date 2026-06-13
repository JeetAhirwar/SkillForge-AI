import express from "express";
import { body } from "express-validator";
import { createBookmark, deleteBookmark, listBookmarks } from "../controllers/bookmarkController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get("/", protect, authorize("student"), listBookmarks);
router.post("/", protect, authorize("student"), body("questionId").optional().notEmpty(), body("bankId").optional().notEmpty(), validate, createBookmark);
router.delete("/:id", protect, authorize("student"), deleteBookmark);

export default router;
