import express from "express";
import { completeRevision, listRevisions } from "../controllers/revisionController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/", protect, authorize("student"), listRevisions);
router.patch("/:id/complete", protect, authorize("student"), completeRevision);
export default router;
