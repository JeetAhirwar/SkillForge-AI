import { body } from "express-validator";
import Attempt from "../models/Attempt.js";
import Certificate from "../models/Certificate.js";
import Revision from "../models/Revision.js";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { awardXP, buildLeaderboard, ensureBadges, evaluateBadges, levelFromXP } from "../services/gamificationService.js";

export const awardXPRules = [
  body("userId").optional().isMongoId(),
  body("action").optional().isString(),
  body("points").isInt({ min: 1, max: 1000 }),
  body("reason").optional().isString()
];

export const gamificationProfile = asyncHandler(async (req, res) => {
  const [user, attempts, revisions, certificates, rankRows] = await Promise.all([
    User.findById(req.user._id).select("name email xp streak longestStreak"),
    Attempt.countDocuments({ student: req.user._id }),
    Revision.countDocuments({ student: req.user._id, status: "completed" }),
    Certificate.countDocuments({ student: req.user._id }),
    User.find({ role: "student", isActive: true }).select("_id xp").sort({ xp: -1 })
  ]);
  const { badges } = await evaluateBadges(req.user._id);
  const rank = rankRows.findIndex((row) => String(row._id) === String(req.user._id)) + 1;

  res.json({
    profile: {
      user,
      totalXP: user.xp || 0,
      level: levelFromXP(user.xp || 0),
      nextLevelXP: levelFromXP(user.xp || 0) * 250,
      rank: rank || null,
      streak: user.streak || 0,
      longestStreak: user.longestStreak || 0,
      badges,
      stats: { attempts, revisionsCompleted: revisions, certificates }
    }
  });
});

export const leaderboard = asyncHandler(async (req, res) => {
  const scope = req.query.scope || "overall";
  const key = req.query.key || "";
  const rows = await buildLeaderboard({ scope, key });
  res.json({ scope, key, leaderboard: rows });
});

export const awardManualXP = asyncHandler(async (req, res) => {
  if (!["admin", "teacher", "institute"].includes(req.user.role)) throw new ApiError(403, "You cannot award XP");
  const userId = req.body.userId || req.user._id;
  const result = await awardXP({
    userId,
    action: req.body.action || "manual",
    points: req.body.points,
    reason: req.body.reason || "Manual XP award",
    metadata: { awardedBy: req.user._id }
  });
  await evaluateBadges(userId);
  res.status(201).json({ xp: result.entry, user: result.user });
});

export const badges = asyncHandler(async (req, res) => {
  const allBadges = await ensureBadges();
  const earned = req.user.role === "student" ? await evaluateBadges(req.user._id) : { badges: [] };
  res.json({ badges: allBadges, earned: earned.badges });
});
