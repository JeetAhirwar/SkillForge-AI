import { body } from "express-validator";
import Assignment from "../models/Assignment.js";
import Attempt from "../models/Attempt.js";
import Batch from "../models/Batch.js";
import Quiz from "../models/Quiz.js";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotifications, logActivity } from "../services/notificationService.js";

const isInstituteOwner = (batch, user) => user.role === "admin" || String(batch.institute) === String(user._id);

const canReadBatch = (batch, user) =>
  isInstituteOwner(batch, user) ||
  (user.role === "teacher" && batch.teachers.some((teacher) => String(teacher._id || teacher) === String(user._id))) ||
  (user.role === "student" && batch.students.some((student) => String(student._id || student) === String(user._id)));

const batchFilterForUser = (user) => {
  if (user.role === "admin") return {};
  if (user.role === "institute") return { institute: user._id };
  if (user.role === "teacher") return { teachers: user._id };
  return { students: user._id };
};

const populateBatch = (query) => query.populate("students", "name email role").populate("teachers", "name email role").populate("assignedQuizzes", "title courseCode moduleName");

const batchPayload = (batch) => ({
  _id: batch._id,
  name: batch.name,
  subject: batch.subject,
  courseCode: batch.courseCode,
  courseTitle: batch.courseTitle,
  institute: batch.institute,
  students: batch.students || [],
  teachers: batch.teachers || [],
  assignedQuizzes: batch.assignedQuizzes || [],
  studentCount: batch.students?.length || 0,
  teacherCount: batch.teachers?.length || 0,
  assignedQuizCount: batch.assignedQuizzes?.length || 0,
  createdAt: batch.createdAt
});

const assignmentPayload = (assignment, completion = {}) => ({
  _id: assignment._id,
  batch: assignment.batch,
  quiz: assignment.quiz,
  dueDate: assignment.dueDate,
  timerMinutes: assignment.timerMinutes,
  passingScore: assignment.passingScore,
  isActive: assignment.isActive,
  completionPercent: completion.completionPercent || 0,
  averageScore: completion.averageScore || 0,
  completedCount: completion.completedCount || 0,
  totalStudents: completion.totalStudents || 0,
  createdAt: assignment.createdAt
});

const getBatchAnalyticsData = async (batch) => {
  const assignments = await Assignment.find({ batch: batch._id, isActive: true }).populate("quiz", "title courseCode moduleName topics");
  const studentIds = batch.students.map((student) => String(student._id || student));
  const quizIds = assignments.map((assignment) => assignment.quiz?._id || assignment.quiz);
  const attempts = await Attempt.find({ student: { $in: studentIds }, quiz: { $in: quizIds } })
    .populate("student", "name email")
    .populate("quiz", "title courseCode moduleName")
    .populate("answers.question", "topic");

  const byStudent = new Map();
  attempts.forEach((attempt) => {
    const key = String(attempt.student?._id || attempt.student);
    const row = byStudent.get(key) || { student: attempt.student, attempts: 0, scoreTotal: 0 };
    row.attempts += 1;
    row.scoreTotal += attempt.accuracy || 0;
    byStudent.set(key, row);
  });

  const topicStats = new Map();
  attempts.forEach((attempt) => {
    attempt.answers.forEach((answer) => {
      const topic = answer.question?.topic || "General";
      const stat = topicStats.get(topic) || { topic, total: 0, correct: 0 };
      stat.total += 1;
      if (answer.isCorrect) stat.correct += 1;
      topicStats.set(topic, stat);
    });
  });

  const assignmentStats = new Map();
  assignments.forEach((assignment) => {
    const quizAttempts = attempts.filter((attempt) => String(attempt.quiz?._id || attempt.quiz) === String(assignment.quiz?._id || assignment.quiz));
    const completedStudents = new Set(quizAttempts.map((attempt) => String(attempt.student?._id || attempt.student)));
    assignmentStats.set(String(assignment._id), {
      completedCount: completedStudents.size,
      totalStudents: studentIds.length,
      completionPercent: studentIds.length ? Math.round((completedStudents.size / studentIds.length) * 100) : 0,
      averageScore: quizAttempts.length ? Math.round(quizAttempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / quizAttempts.length) : 0
    });
  });

  const performers = [...byStudent.values()].map((item) => ({
    student: item.student,
    attempts: item.attempts,
    averageScore: item.attempts ? Math.round(item.scoreTotal / item.attempts) : 0
  }));

  return {
    assignments: assignments.map((assignment) => assignmentPayload(assignment, assignmentStats.get(String(assignment._id)))),
    attempts,
    batchProgress: assignments.length
      ? Math.round([...assignmentStats.values()].reduce((sum, item) => sum + item.completionPercent, 0) / assignments.length)
      : 0,
    averageScore: attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / attempts.length) : 0,
    weakTopics: [...topicStats.values()]
      .map((item) => ({ ...item, accuracy: item.total ? Math.round((item.correct / item.total) * 100) : 0 }))
      .filter((item) => item.accuracy < 70)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 8),
    topPerformers: performers.sort((a, b) => b.averageScore - a.averageScore).slice(0, 5),
    lowPerformers: performers.sort((a, b) => a.averageScore - b.averageScore).slice(0, 5),
    recentActivity: attempts.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 8)
  };
};

export const batchRules = [
  body("name").trim().isLength({ min: 2 }),
  body("students").optional().isArray(),
  body("teachers").optional().isArray()
];

export const updateBatchRules = [
  body("name").optional().trim().isLength({ min: 2 }),
  body("students").optional().isArray(),
  body("teachers").optional().isArray()
];

export const assignmentRules = [
  body("batch").isMongoId(),
  body("quiz").isMongoId(),
  body("passingScore").optional().isInt({ min: 0, max: 100 }),
  body("timerMinutes").optional().isInt({ min: 1, max: 240 })
];

export const instituteDashboard = asyncHandler(async (req, res) => {
  const batches = await populateBatch(Batch.find(batchFilterForUser(req.user)).sort({ createdAt: -1 }));
  const batchIds = batches.map((batch) => batch._id);
  const [assignments, availableStudents, availableTeachers, availableQuizzes] = await Promise.all([
    Assignment.find({ batch: { $in: batchIds }, isActive: true }).populate("quiz", "title courseCode moduleName"),
    User.find({ role: "student", isActive: true }).select("name email role").sort("name"),
    User.find({ role: "teacher", isActive: true }).select("name email role isApproved").sort("name"),
    Quiz.find({ isPublished: true }).select("title courseCode moduleName subject durationMinutes difficulty").sort("courseCode title")
  ]);
  const studentIds = [...new Set(batches.flatMap((batch) => batch.students.map((student) => String(student._id))))];
  const teacherIds = [...new Set(batches.flatMap((batch) => batch.teachers.map((teacher) => String(teacher._id))))];
  const attempts = await Attempt.find({ student: { $in: studentIds }, quiz: { $in: assignments.map((item) => item.quiz?._id || item.quiz) } })
    .populate("student", "name email")
    .populate("quiz", "title courseCode moduleName")
    .populate("answers.question", "topic");

  const topicStats = new Map();
  attempts.forEach((attempt) => {
    attempt.answers.forEach((answer) => {
      const topic = answer.question?.topic || "General";
      const stat = topicStats.get(topic) || { topic, total: 0, correct: 0 };
      stat.total += 1;
      if (answer.isCorrect) stat.correct += 1;
      topicStats.set(topic, stat);
    });
  });

  res.json({
    stats: {
      totalStudents: studentIds.length,
      totalTeachers: teacherIds.length,
      totalBatches: batches.length,
      assignedQuizzes: assignments.length,
      batchAverageScore: attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / attempts.length) : 0
    },
    weakModules: [...topicStats.values()]
      .map((item) => ({ ...item, accuracy: item.total ? Math.round((item.correct / item.total) * 100) : 0 }))
      .filter((item) => item.accuracy < 70)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 8),
    recentActivity: attempts.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 8),
    batches: batches.map(batchPayload),
    assignments: assignments.map((assignment) => assignmentPayload(assignment)),
    availableStudents,
    availableTeachers,
    availableQuizzes
  });
});

export const listBatches = asyncHandler(async (req, res) => {
  const batches = await populateBatch(Batch.find(batchFilterForUser(req.user)).sort({ createdAt: -1 }));
  res.json({ batches: batches.map(batchPayload) });
});

export const getBatch = asyncHandler(async (req, res) => {
  const batch = await populateBatch(Batch.findById(req.params.id));
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!canReadBatch(batch, req.user)) throw new ApiError(403, "You cannot access this batch");
  res.json({ batch: batchPayload(batch) });
});

export const createBatch = asyncHandler(async (req, res) => {
  const institute = req.user.role === "admin" && req.body.institute ? req.body.institute : req.user._id;
  const batch = await Batch.create({
    name: req.body.name,
    institute,
    subject: req.body.subject || "",
    courseCode: req.body.courseCode || "",
    courseTitle: req.body.courseTitle || "",
    students: req.body.students || [],
    teachers: req.body.teachers || [],
    assignedQuizzes: []
  });
  res.status(201).json({ batch: batchPayload(await populateBatch(Batch.findById(batch._id))) });
});

export const updateBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!isInstituteOwner(batch, req.user)) throw new ApiError(403, "Only institute owner/admin can update this batch");
  ["name", "subject", "courseCode", "courseTitle"].forEach((field) => {
    if (req.body[field] !== undefined) batch[field] = req.body[field];
  });
  if (req.body.students) batch.students = req.body.students;
  if (req.body.teachers) batch.teachers = req.body.teachers;
  await batch.save();
  res.json({ batch: batchPayload(await populateBatch(Batch.findById(batch._id))) });
});

export const deleteBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!isInstituteOwner(batch, req.user)) throw new ApiError(403, "Only institute owner/admin can delete this batch");
  await User.updateMany({ batch: batch._id }, { $unset: { batch: "" } });
  await Quiz.updateMany({ assignedBatches: batch._id }, { $pull: { assignedBatches: batch._id } });
  await Assignment.deleteMany({ batch: batch._id });
  await batch.deleteOne();
  res.json({ message: "Batch deleted" });
});

export const addBatchStudents = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!isInstituteOwner(batch, req.user)) throw new ApiError(403, "Only institute owner/admin can update this batch");
  const ids = req.body.students || req.body.studentIds || [];
  batch.students.addToSet(...ids);
  await batch.save();
  await User.updateMany({ _id: { $in: ids }, role: "student" }, { batch: batch._id, institute: batch.institute });
  res.json({ batch: batchPayload(await populateBatch(Batch.findById(batch._id))) });
});

export const addBatchTeachers = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!isInstituteOwner(batch, req.user)) throw new ApiError(403, "Only institute owner/admin can update this batch");
  const ids = req.body.teachers || req.body.teacherIds || [];
  batch.teachers.addToSet(...ids);
  await batch.save();
  await User.updateMany({ _id: { $in: ids }, role: "teacher" }, { institute: batch.institute });
  res.json({ batch: batchPayload(await populateBatch(Batch.findById(batch._id))) });
});

export const createAssignment = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.body.batch);
  if (!batch) throw new ApiError(404, "Batch not found");
  const canAssign = isInstituteOwner(batch, req.user) || (req.user.role === "teacher" && batch.teachers.some((teacher) => String(teacher) === String(req.user._id)));
  if (!canAssign) throw new ApiError(403, "You cannot assign quizzes to this batch");
  const quiz = await Quiz.findById(req.body.quiz);
  if (!quiz) throw new ApiError(404, "Quiz not found");

  const assignment = await Assignment.findOneAndUpdate(
    { batch: batch._id, quiz: quiz._id },
    {
      batch: batch._id,
      quiz: quiz._id,
      institute: batch.institute,
      assignedBy: req.user._id,
      dueDate: req.body.dueDate,
      timerMinutes: req.body.timerMinutes || quiz.durationMinutes,
      passingScore: req.body.passingScore || 60,
      isActive: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).populate("batch", "name").populate("quiz", "title courseCode moduleName");
  batch.assignedQuizzes.addToSet(quiz._id);
  await batch.save();
  await Quiz.findByIdAndUpdate(quiz._id, { $addToSet: { assignedBatches: batch._id } });
  await createNotifications(batch.students.map((student) => ({
    user: student,
    type: "quiz_assigned",
    title: "New quiz assigned",
    message: `${quiz.title} assigned to ${batch.name}`,
    link: "/assigned-quizzes",
    metadata: { batch: batch._id, quiz: quiz._id, assignment: assignment._id }
  })));
  if (assignment.dueDate && new Date(assignment.dueDate).getTime() - Date.now() <= 2 * 24 * 60 * 60 * 1000) {
    await createNotifications(batch.students.map((student) => ({
      user: student,
      type: "quiz_due_soon",
      title: "Quiz due soon",
      message: `${quiz.title} is due soon for ${batch.name}.`,
      link: "/assigned-quizzes",
      metadata: { batch: batch._id, quiz: quiz._id, assignment: assignment._id, dueDate: assignment.dueDate }
    })));
  }
  await Promise.all(batch.students.map((student) => logActivity({
    user: student,
    actor: req.user._id,
    type: "quiz_assigned",
    title: "Quiz assigned",
    message: `${quiz.title} assigned to ${batch.name}`,
    link: "/assigned-quizzes",
    metadata: { batch: batch._id, quiz: quiz._id, assignment: assignment._id }
  })));
  res.status(201).json({ assignment: assignmentPayload(assignment) });
});

export const listAssignments = asyncHandler(async (req, res) => {
  const batches = await Batch.find(batchFilterForUser(req.user)).select("_id");
  const batchIds = batches.map((batch) => batch._id);
  const assignments = await Assignment.find({ batch: { $in: batchIds }, isActive: true })
    .populate("batch", "name subject courseCode")
    .populate("quiz", "title courseCode moduleName difficulty durationMinutes")
    .sort({ dueDate: 1, createdAt: -1 });
  res.json({ assignments: assignments.map((assignment) => assignmentPayload(assignment)) });
});

export const batchAnalytics = asyncHandler(async (req, res) => {
  const batch = await populateBatch(Batch.findById(req.params.id));
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!canReadBatch(batch, req.user)) throw new ApiError(403, "You cannot access this batch");
  const analytics = await getBatchAnalyticsData(batch);
  res.json({ batch: batchPayload(batch), analytics });
});
