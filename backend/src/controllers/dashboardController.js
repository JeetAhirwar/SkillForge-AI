import Attempt from "../models/Attempt.js";
import Revision from "../models/Revision.js";
import Quiz from "../models/Quiz.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculatePlacementReadiness } from "../services/scoringService.js";

export const studentDashboard = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ student: req.user._id }).populate("quiz", "title subject difficulty");
  const revisions = await Revision.find({ student: req.user._id }).populate("question", "questionText explanation options correctOption");
  const dueToday = revisions.filter((r) => r.schedule.some((s) => !s.completed && s.dueDate <= new Date()));
  const avg = attempts.length ? Math.round(attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length) : 0;

  const subjectStats = {};
  attempts.forEach((attempt) => {
    const subject = attempt.quiz?.subject || "General";
    subjectStats[subject] ||= { subject, attempts: 0, accuracy: 0 };
    subjectStats[subject].attempts += 1;
    subjectStats[subject].accuracy += attempt.accuracy;
  });
  const weakSubjects = Object.values(subjectStats)
    .map((s) => ({ ...s, accuracy: Math.round(s.accuracy / s.attempts) }))
    .filter((s) => s.accuracy < 70);

  const completedSlots = revisions.flatMap((r) => r.schedule).filter((s) => s.completed).length;
  const totalSlots = revisions.flatMap((r) => r.schedule).length || 1;
  const revisionCompletion = Math.round((completedSlots / totalSlots) * 100);
  const placementScore = calculatePlacementReadiness({
    averageAccuracy: avg,
    revisionCompletion,
    interviewPractice: attempts.length * 8,
    streak: req.user.streak,
    projectCompletion: req.user.projectCompletion
  });

  res.json({
    stats: {
      totalQuizzesAttempted: attempts.length,
      averageScore: avg,
      weakSubjects,
      dailyStreak: req.user.streak,
      xp: req.user.xp,
      jobReadinessScore: placementScore,
      revisionCompletion
    },
    todayRevision: dueToday,
    recentQuizzes: attempts.slice(-5).reverse(),
    recommendedTopics: weakSubjects.map((s) => s.subject)
  });
});

export const leaderboard = asyncHandler(async (req, res) => {
  const users = await User.find({ role: "student" }).sort({ xp: -1 }).limit(20).select("name xp streak");
  res.json({ leaderboard: users.map((u, index) => ({ rank: index + 1, name: u.name, xp: u.xp, streak: u.streak })) });
});

export const platformAnalytics = asyncHandler(async (req, res) => {
  const [students, teachers, quizzes, attempts] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "teacher" }),
    Quiz.countDocuments(),
    Attempt.countDocuments()
  ]);
  res.json({ analytics: { students, teachers, quizzes, attempts } });
});
