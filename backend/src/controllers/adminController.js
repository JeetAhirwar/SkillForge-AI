import User from "../models/User.js";
import Category from "../models/Category.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Attempt from "../models/Attempt.js";
import Batch from "../models/Batch.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const userPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isApproved: user.isApproved,
  isActive: user.isActive,
  xp: user.xp,
  streak: user.streak,
  createdAt: user.createdAt
});

const quizPayload = (quiz, performance) => ({
  _id: quiz._id,
  title: quiz.title,
  subject: quiz.subject,
  topLevelCategory: quiz.topLevelCategory,
  subjectArea: quiz.subjectArea,
  courseCode: quiz.courseCode,
  courseTitle: quiz.courseTitle,
  moduleName: quiz.moduleName,
  difficulty: quiz.difficulty,
  durationMinutes: quiz.durationMinutes,
  isPublished: quiz.isPublished,
  questionCount: quiz.questions?.length || 0,
  createdBy: quiz.createdBy,
  attempts: performance?.attempts || 0,
  averageScore: performance?.averageScore || 0,
  createdAt: quiz.createdAt
});

const questionPayload = (question) => ({
  _id: question._id,
  bankId: question.bankId,
  subject: question.subject,
  topic: question.topic,
  topLevelCategory: question.topLevelCategory,
  subjectArea: question.subjectArea,
  courseCode: question.courseCode,
  moduleName: question.moduleName,
  difficulty: question.difficulty,
  questionText: question.questionText,
  options: question.options,
  correctOption: question.correctOption,
  correctAnswer: question.options?.[question.correctOption],
  explanation: question.explanation,
  tags: question.tags,
  isArchived: question.isArchived,
  duplicateHash: question.duplicateHash,
  createdBy: question.createdBy,
  createdAt: question.createdAt
});

export const adminDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalStudents, totalTeachers, totalQuizzes, totalQuestions, totalAttempts, activeUsers, attempts, recentUsers, recentAttempts] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "teacher" }),
    Quiz.countDocuments(),
    Question.countDocuments({ isArchived: false }),
    Attempt.countDocuments(),
    User.countDocuments({ isActive: true }),
    Attempt.find().select("accuracy"),
    User.find().select("-password").sort({ createdAt: -1 }).limit(5),
    Attempt.find().populate("student", "name email").populate("quiz", "title courseCode").sort({ completedAt: -1 }).limit(8)
  ]);
  const platformAverageScore = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / attempts.length) : 0;

  res.json({
    stats: {
      totalUsers,
      totalStudents,
      totalTeachers,
      totalQuizzes,
      totalQuestions,
      totalAttempts,
      activeUsers,
      platformAverageScore
    },
    recentActivity: [
      ...recentUsers.map((user) => ({ type: "user", label: `${user.name} joined as ${user.role}`, createdAt: user.createdAt })),
      ...recentAttempts.map((attempt) => ({
        type: "attempt",
        label: `${attempt.student?.name || "Student"} attempted ${attempt.quiz?.title || "quiz"} (${attempt.accuracy}%)`,
        createdAt: attempt.completedAt || attempt.createdAt
      }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10)
  });
});

export const users = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;
  if (req.query.search) {
    filter.$or = [
      { name: new RegExp(req.query.search, "i") },
      { email: new RegExp(req.query.search, "i") }
    ];
  }
  const rows = await User.find(filter).select("-password").sort("-createdAt");
  res.json({ users: rows.map(userPayload) });
});

export const approveTeacher = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select("-password");
  res.json({ user });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const allowedRoles = ["student", "teacher", "admin", "institute"];
  if (!allowedRoles.includes(req.body.role)) throw new ApiError(422, "Invalid role");
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  user.role = req.body.role;
  if (user.role === "teacher") user.isApproved = req.body.isApproved ?? user.isApproved;
  await user.save();
  res.json({ user: userPayload(user) });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  if (String(user._id) === String(req.user._id) && req.body.isActive === false) {
    throw new ApiError(400, "You cannot deactivate your own account");
  }
  if (req.body.isActive !== undefined) user.isActive = Boolean(req.body.isActive);
  if (req.body.isApproved !== undefined) user.isApproved = Boolean(req.body.isApproved);
  await user.save();
  res.json({ user: userPayload(user) });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw new ApiError(400, "You cannot delete your own account");
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  await user.deleteOne();
  res.json({ message: "User deleted" });
});

export const createCategory = asyncHandler(async (req, res) => {
  res.status(201).json({ category: await Category.create(req.body) });
});

export const categories = asyncHandler(async (req, res) => {
  res.json({ categories: await Category.find().sort("name") });
});

export const adminQuizzes = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.subject) filter.subject = new RegExp(req.query.subject, "i");
  if (req.query.courseCode) filter.courseCode = new RegExp(req.query.courseCode, "i");
  if (req.query.moduleName) filter.moduleName = new RegExp(req.query.moduleName, "i");
  if (req.query.status === "published") filter.isPublished = true;
  if (req.query.status === "disabled") filter.isPublished = false;
  const quizzes = await Quiz.find(filter).populate("category", "name").populate("createdBy", "name email").populate("questions", "_id").sort({ createdAt: -1 });
  const attemptStats = await Attempt.aggregate([
    { $group: { _id: "$quiz", attempts: { $sum: 1 }, averageScore: { $avg: "$accuracy" } } }
  ]);
  const performance = new Map(attemptStats.map((item) => [String(item._id), { attempts: item.attempts, averageScore: Math.round(item.averageScore || 0) }]));
  res.json({ quizzes: quizzes.map((quiz) => quizPayload(quiz, performance.get(String(quiz._id)))) });
});

export const adminQuestions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.includeArchived !== "true") filter.isArchived = false;
  if (req.query.subject) filter.subject = new RegExp(req.query.subject, "i");
  if (req.query.courseCode) filter.courseCode = new RegExp(req.query.courseCode, "i");
  if (req.query.topic) filter.topic = new RegExp(req.query.topic, "i");
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.search) filter.$text = { $search: req.query.search };
  const limit = Math.min(Number(req.query.limit) || 100, 250);
  const questions = await Question.find(filter).populate("createdBy", "name email").sort({ createdAt: -1 }).limit(limit);
  res.json({ questions: questions.map(questionPayload) });
});

export const createBatch = asyncHandler(async (req, res) => {
  res.status(201).json({ batch: await Batch.create({ ...req.body, institute: req.user._id }) });
});

export const batches = asyncHandler(async (req, res) => {
  const filter = req.user.role === "institute" ? { institute: req.user._id } : {};
  res.json({ batches: await Batch.find(filter).populate("students teachers assignedQuizzes", "name title email") });
});
