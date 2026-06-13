import express from "express";
import { body } from "express-validator";
import { reviewAttempt, submitAttempt } from "../controllers/quizController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorize("student"),
  body("quizId").isMongoId(),
  body("answers").isArray(),
  validate,
  (req, res, next) => {
    req.params.id = req.body.quizId;
    return submitAttempt(req, res, next);
  }
);

router.get("/:id/review", protect, authorize("student"), reviewAttempt);

export default router;
