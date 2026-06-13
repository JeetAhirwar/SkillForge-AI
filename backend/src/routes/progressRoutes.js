import express from "express";
import { getProgress } from "../controllers/progressController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, authorize("student"), getProgress);

export default router;
