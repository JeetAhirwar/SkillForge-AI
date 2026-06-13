import express from "express";
import { dashboardAnalytics } from "../controllers/analyticsController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("student"), dashboardAnalytics);

export default router;
