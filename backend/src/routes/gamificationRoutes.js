import express from "express";
import { awardManualXP, awardXPRules, badges, gamificationProfile, leaderboard } from "../controllers/gamificationController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get("/profile", protect, gamificationProfile);
router.get("/leaderboard", protect, leaderboard);
router.post("/award-xp", protect, awardXPRules, validate, awardManualXP);
router.get("/badges", protect, badges);

export default router;
