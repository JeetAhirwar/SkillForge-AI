import express from "express";
import { getReadiness } from "../controllers/readinessController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, authorize("student"), getReadiness);

export default router;
