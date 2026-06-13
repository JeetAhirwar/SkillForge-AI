import Attempt from "../models/Attempt.js";
import Badge from "../models/Badge.js";
import Certificate from "../models/Certificate.js";
import InterviewPractice from "../models/InterviewPractice.js";
import LeaderboardEntry from "../models/LeaderboardEntry.js";
import Revision from "../models/Revision.js";
import User from "../models/User.js";
import UserXP from "../models/UserXP.js";

export const XP_VALUES = {
  quiz_completed: 25,
  high_score: 40,
  revision_completed: 15,
  daily_streak: 10,
  interview_practice: 12,
  certificate_earned: 75,
  manual: 0
};

const badgeDefinitions = [
  { name: "First Quiz Completed", description: "Complete your first quiz.", icon: "trophy", criteria: "attempts >= 1", xpReward: 25 },
  { name: "7-Day Streak", description: "Maintain a 7 day practice streak.", icon: "flame", criteria: "streak >= 7", xpReward: 70 },
  { name: "Revision Master", description: "Complete at least 10 revision items.", icon: "refresh", criteria: "completed revisions >= 10", xpReward: 80 },
  { name: "Top Scorer", description: "Score 90% or above in any quiz.", icon: "star", criteria: "highest score >= 90", xpReward: 60 },
  { name: "Interview Ready", description: "Practice at least 8 interview questions.", icon: "briefcase", criteria: "interview practice >= 8", xpReward: 60 },
  { name: "CSIT802 Champion", description: "Pass all CSIT802 module quizzes.", icon: "award", criteria: "all CSIT802 modules passed", xpReward: 100 }
];

export const levelFromXP = (xp = 0) => Math.floor(xp / 250) + 1;

export const awardXP = async ({ userId, action, points, reason = "", metadata = {} }) => {
  const value = Number(points ?? XP_VALUES[action] ?? 0);
  if (!value) return null;
  const [entry, user] = await Promise.all([
    UserXP.create({ user: userId, action, points: value, reason, metadata }),
    User.findByIdAndUpdate(userId, { $inc: { xp: value } }, { new: true })
  ]);
  return { entry, user };
};

export const ensureBadges = async () => {
  await Promise.all(badgeDefinitions.map((badge) =>
    Badge.findOneAndUpdate({ name: badge.name }, badge, { upsert: true, new: true, setDefaultsOnInsert: true })
  ));
  return Badge.find().sort("name");
};

export const evaluateBadges = async (userId) => {
  const [badges, user, attempts, revisions, interviewCount, certificates] = await Promise.all([
    ensureBadges(),
    User.findById(userId),
    Attempt.find({ student: userId }).populate("quiz", "courseCode"),
    Revision.find({ student: userId, status: "completed" }),
    InterviewPractice.countDocuments({ student: userId, practiced: true }),
    Certificate.find({ student: userId })
  ]);

  const highestScore = attempts.length ? Math.max(...attempts.map((attempt) => attempt.accuracy || 0)) : 0;
  const csit802Attempts = attempts.filter((attempt) => attempt.quiz?.courseCode === "CSIT802" && (attempt.accuracy || 0) >= 60);
  const passedCSIT802Modules = new Set(csit802Attempts.map((attempt) => String(attempt.quiz?._id || attempt.quiz))).size;
  const checks = {
    "First Quiz Completed": attempts.length >= 1,
    "7-Day Streak": (user?.streak || 0) >= 7,
    "Revision Master": revisions.length >= 10,
    "Top Scorer": highestScore >= 90,
    "Interview Ready": interviewCount >= 8,
    "CSIT802 Champion": passedCSIT802Modules >= 6
  };

  const newlyEarned = [];
  for (const badge of badges) {
    if (checks[badge.name] && !badge.users.some((id) => String(id) === String(userId))) {
      badge.users.push(userId);
      await badge.save();
      newlyEarned.push(badge);
      if (badge.xpReward) {
        await awardXP({ userId, action: "manual", points: badge.xpReward, reason: `Badge earned: ${badge.name}`, metadata: { badge: badge._id } });
      }
    }
  }

  return { badges: await Badge.find({ users: userId }).sort("name"), newlyEarned };
};

const dateFilter = (scope) => {
  const now = new Date();
  if (scope === "weekly") {
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return { createdAt: { $gte: weekAgo } };
  }
  if (scope === "monthly") {
    const monthAgo = new Date(now);
    monthAgo.setMonth(now.getMonth() - 1);
    return { createdAt: { $gte: monthAgo } };
  }
  return {};
};

export const buildLeaderboard = async ({ scope = "overall", key = "" }) => {
  const students = await User.find({ role: "student", isActive: true }).select("name email xp streak").sort({ xp: -1 });
  let rows = [];

  if (scope === "overall") {
    rows = students.map((student) => ({ user: student, xp: student.xp || 0, score: student.xp || 0, attempts: 0 }));
  } else if (scope === "weekly" || scope === "monthly") {
    const xpRows = await UserXP.aggregate([
      { $match: dateFilter(scope) },
      { $group: { _id: "$user", xp: { $sum: "$points" } } },
      { $sort: { xp: -1 } }
    ]);
    const userMap = new Map(students.map((student) => [String(student._id), student]));
    rows = xpRows.map((item) => ({ user: userMap.get(String(item._id)), xp: item.xp, score: item.xp, attempts: 0 })).filter((item) => item.user);
  } else {
    const match = {};
    if (scope === "subject" && key) match["quiz.subject"] = key;
    if (scope === "course" && key) match["quiz.courseCode"] = key;
    const attempts = await Attempt.find().populate("quiz", "subject courseCode");
    const filtered = attempts.filter((attempt) => {
      if (scope === "subject" && key) return attempt.quiz?.subject === key || attempt.quiz?.subjectArea === key || attempt.quiz?.topLevelCategory === key;
      if (scope === "course" && key) return attempt.quiz?.courseCode === key;
      return true;
    });
    const userMap = new Map(students.map((student) => [String(student._id), student]));
    const bucket = new Map();
    filtered.forEach((attempt) => {
      const id = String(attempt.student);
      const row = bucket.get(id) || { user: userMap.get(id), xp: 0, scoreTotal: 0, attempts: 0 };
      row.xp += Math.round(attempt.accuracy || 0);
      row.scoreTotal += attempt.accuracy || 0;
      row.attempts += 1;
      bucket.set(id, row);
    });
    rows = [...bucket.values()].filter((item) => item.user).map((item) => ({ ...item, score: item.attempts ? Math.round(item.scoreTotal / item.attempts) : 0 }));
  }

  rows = rows.sort((a, b) => b.xp - a.xp).slice(0, 50).map((row, index) => ({
    rank: index + 1,
    user: { _id: row.user._id, name: row.user.name, email: row.user.email },
    xp: row.xp,
    score: row.score,
    attempts: row.attempts,
    streak: row.user.streak || 0,
    level: levelFromXP(row.user.xp || 0)
  }));

  await Promise.all(rows.map((row) =>
    LeaderboardEntry.findOneAndUpdate(
      { user: row.user._id, scope, key: key || scope },
      { xp: row.xp, score: row.score, attempts: row.attempts, rank: row.rank },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  ));

  return rows;
};
