import express from "express";
import { leaderboard, platformAnalytics, studentDashboard } from "../controllers/dashboardController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/student", protect, authorize("student"), studentDashboard);
router.get("/leaderboard", protect, leaderboard);
router.get("/analytics", protect, authorize("admin"), platformAnalytics);
export default router;
