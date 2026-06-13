import { body } from "express-validator";
import Attempt from "../models/Attempt.js";
import Category from "../models/Category.js";
import Question from "../models/Question.js";
import Quiz from "../models/Quiz.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const difficultyValues = ["Beginner", "Intermediate", "Advanced"];

const teacherFilter = (user) => (user.role === "admin" ? {} : { createdBy: user._id });

const canManageDocument = (doc, user) => user.role === "admin" || String(doc.createdBy || "") === String(user._id);

const ensureCategory = async (name = "Teacher Managed") =>
  Category.findOneAndUpdate(
    { name },
    { name, description: `${name} question and quiz content`, isActive: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

const answerIndexFromBody = (bodyPayload, options) => {
  if (Number.isInteger(bodyPayload.correctOption)) return bodyPayload.correctOption;
  const answer = String(bodyPayload.correctAnswer || "").trim();
  const letterIndex = "ABCD".indexOf(answer.toUpperCase());
  if (letterIndex >= 0) return letterIndex;
  return options.findIndex((option) => option.trim().toLowerCase() === answer.toLowerCase());
};

const quizPayload = (quiz) => ({
  _id: quiz._id,
  title: quiz.title,
  description: quiz.description,
  subject: quiz.subject,
  topLevelCategory: quiz.topLevelCategory,
  subjectArea: quiz.subjectArea,
  courseCode: quiz.courseCode,
  courseTitle: quiz.courseTitle,
  module: quiz.module,
  moduleName: quiz.moduleName,
  difficulty: quiz.difficulty,
  durationMinutes: quiz.durationMinutes,
  isPublished: quiz.isPublished,
  questionCount: quiz.questions?.length || 0,
  questions: quiz.questions || [],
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
  courseTitle: question.courseTitle,
  moduleName: question.moduleName,
  difficulty: question.difficulty,
  questionText: question.questionText,
  options: question.options,
  correctOption: question.correctOption,
  correctAnswer: question.options?.[question.correctOption],
  explanation: question.explanation,
  tags: question.tags,
  quiz: question.quiz,
  createdAt: question.createdAt
});

const quizValidationRules = (optional = false) => {
  const maybe = (rule) => (optional ? rule.optional() : rule);
  return [
    maybe(body("title").trim().isLength({ min: 3 })),
    maybe(body("subject").trim().notEmpty()),
    body("difficulty").optional().isIn(difficultyValues),
    body("durationMinutes").optional().isInt({ min: 1, max: 240 }),
    body("questionIds").optional().isArray()
  ];
};

const questionValidationRules = (optional = false) => {
  const maybe = (rule) => (optional ? rule.optional() : rule);
  return [
    maybe(body("subject").trim().notEmpty()),
    maybe(body("topic").trim().notEmpty()),
    body("questionText").optional().trim().notEmpty(),
    body("question").optional().trim().notEmpty(),
    maybe(body("options").isArray({ min: 2 })),
    body("difficulty").optional().isIn(difficultyValues),
    body("explanation").optional().isString()
  ];
};

export const createTeacherQuizRules = quizValidationRules(false);
export const updateTeacherQuizRules = quizValidationRules(true);
export const createTeacherQuestionRules = questionValidationRules(false);
export const updateTeacherQuestionRules = questionValidationRules(true);

export const teacherQuizRules = [
  body("title").trim().isLength({ min: 3 }),
  body("subject").trim().notEmpty(),
  body("difficulty").optional().isIn(difficultyValues),
  body("durationMinutes").optional().isInt({ min: 1, max: 240 }),
  body("questionIds").optional().isArray()
];

export const teacherQuestionRules = [
  body("subject").trim().notEmpty(),
  body("topic").trim().notEmpty(),
  body("questionText").optional().trim().notEmpty(),
  body("question").optional().trim().notEmpty(),
  body("options").isArray({ min: 2 }),
  body("difficulty").optional().isIn(difficultyValues),
  body("explanation").optional().isString()
];

export const teacherDashboard = asyncHandler(async (req, res) => {
  const quizOwnerFilter = teacherFilter(req.user);
  const questionOwnerFilter = teacherFilter(req.user);
  const quizzes = await Quiz.find(quizOwnerFilter).populate("questions", "_id").sort({ createdAt: -1 });
  const questions = await Question.find({ ...questionOwnerFilter, isArchived: false });
  const quizIds = quizzes.map((quiz) => quiz._id);
  const attempts = await Attempt.find({ quiz: { $in: quizIds } })
    .populate("student", "name email")
    .populate("quiz", "title subject topic moduleName")
    .sort({ completedAt: -1 })
    .limit(25);

  const allAttempts = await Attempt.find({ quiz: { $in: quizIds } }).populate("answers.question", "topic");
  const averageClassScore = allAttempts.length
    ? Math.round(allAttempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / allAttempts.length)
    : 0;
  const topicStats = new Map();
  allAttempts.forEach((attempt) => {
    attempt.answers.forEach((answer) => {
      const topic = answer.question?.topic || "General";
      const stat = topicStats.get(topic) || { topic, total: 0, correct: 0 };
      stat.total += 1;
      if (answer.isCorrect) stat.correct += 1;
      topicStats.set(topic, stat);
    });
  });
  const weakTopics = [...topicStats.values()]
    .map((item) => ({ ...item, accuracy: item.total ? Math.round((item.correct / item.total) * 100) : 0 }))
    .filter((item) => item.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 8);

  res.json({
    stats: {
      totalQuizzesCreated: quizzes.length,
      totalQuestionsManaged: questions.length,
      studentAttempts: allAttempts.length,
      averageClassScore
    },
    weakTopics,
    recentAttempts: attempts,
    quizzes: quizzes.slice(0, 10).map(quizPayload),
    questions: questions.slice(0, 15).map(questionPayload)
  });
});

export const createTeacherQuiz = asyncHandler(async (req, res) => {
  const category = await ensureCategory(req.body.topLevelCategory || req.body.subject);
  const questionIds = req.body.questionIds || [];
  const quiz = await Quiz.create({
    title: req.body.title,
    description: req.body.description || "",
    category: category._id,
    topLevelCategory: req.body.topLevelCategory || req.body.subject,
    subject: req.body.subject,
    subjectArea: req.body.subjectArea || req.body.subject,
    courseCode: req.body.courseCode || "",
    courseTitle: req.body.courseTitle || "",
    module: req.body.module || "",
    moduleName: req.body.moduleName || req.body.topics?.[0] || "",
    topics: req.body.topics?.length ? req.body.topics : [req.body.moduleName || req.body.subject],
    difficulty: req.body.difficulty || "Beginner",
    durationMinutes: req.body.durationMinutes || 15,
    questions: questionIds,
    createdBy: req.user._id,
    isPublished: req.body.isPublished ?? true
  });
  if (questionIds.length) await Question.updateMany({ _id: { $in: questionIds } }, { quiz: quiz._id });
  res.status(201).json({ quiz: quizPayload(await quiz.populate("questions")) });
});

export const updateTeacherQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (!canManageDocument(quiz, req.user)) throw new ApiError(403, "You can only manage your own quizzes");

  const allowed = ["title", "description", "topLevelCategory", "subject", "subjectArea", "courseCode", "courseTitle", "module", "moduleName", "topics", "difficulty", "durationMinutes", "isPublished"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) quiz[field] = req.body[field];
  });
  if (req.body.questionIds) {
    quiz.questions = req.body.questionIds;
    await Question.updateMany({ _id: { $in: req.body.questionIds } }, { quiz: quiz._id });
  }
  await quiz.save();
  res.json({ quiz: quizPayload(await quiz.populate("questions")) });
});

export const deleteTeacherQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (!canManageDocument(quiz, req.user)) throw new ApiError(403, "You can only delete your own quizzes");
  await Question.updateMany({ quiz: quiz._id }, { $unset: { quiz: "" } });
  await quiz.deleteOne();
  res.json({ message: "Quiz deleted" });
});

export const createTeacherQuestion = asyncHandler(async (req, res) => {
  const options = req.body.options.map((item) => String(item).trim()).filter(Boolean);
  const correctOption = answerIndexFromBody(req.body, options);
  if (correctOption < 0 || correctOption >= options.length) throw new ApiError(422, "Correct answer must match an option");
  const category = await ensureCategory(req.body.topLevelCategory || req.body.subject);
  const question = await Question.create({
    type: req.body.type || "mcq",
    topLevelCategory: req.body.topLevelCategory || req.body.subject,
    courseCode: req.body.courseCode || "",
    courseTitle: req.body.courseTitle || "",
    subjectArea: req.body.subjectArea || req.body.subject,
    module: req.body.module || "",
    moduleName: req.body.moduleName || "",
    batchNumber: req.body.batchNumber || "",
    category: category._id,
    subject: req.body.subject,
    topic: req.body.topic,
    difficulty: req.body.difficulty || "Beginner",
    questionText: req.body.questionText || req.body.question,
    options,
    correctOption,
    explanation: req.body.explanation || "",
    tags: req.body.tags || [],
    source: "manual",
    createdBy: req.user._id,
    quiz: req.body.quiz || undefined
  });
  if (question.quiz) await Quiz.findByIdAndUpdate(question.quiz, { $addToSet: { questions: question._id } });
  res.status(201).json({ question: questionPayload(question) });
});

export const updateTeacherQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question || question.isArchived) throw new ApiError(404, "Question not found");
  if (!canManageDocument(question, req.user)) throw new ApiError(403, "You can only manage your own questions");

  const oldQuiz = question.quiz ? String(question.quiz) : "";
  const allowed = ["type", "topLevelCategory", "courseCode", "courseTitle", "subjectArea", "module", "moduleName", "batchNumber", "subject", "topic", "difficulty", "questionText", "explanation", "tags", "quiz"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) question[field] = req.body[field];
  });
  if (req.body.question) question.questionText = req.body.question;
  if (req.body.options) question.options = req.body.options.map((item) => String(item).trim()).filter(Boolean);
  if (req.body.correctOption !== undefined || req.body.correctAnswer !== undefined || req.body.options) {
    const correctOption = answerIndexFromBody(req.body, question.options);
    if (correctOption < 0 || correctOption >= question.options.length) throw new ApiError(422, "Correct answer must match an option");
    question.correctOption = correctOption;
  }
  await question.save();
  const newQuiz = question.quiz ? String(question.quiz) : "";
  if (oldQuiz && oldQuiz !== newQuiz) await Quiz.findByIdAndUpdate(oldQuiz, { $pull: { questions: question._id } });
  if (newQuiz) await Quiz.findByIdAndUpdate(newQuiz, { $addToSet: { questions: question._id } });
  res.json({ question: questionPayload(question) });
});

export const deleteTeacherQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question || question.isArchived) throw new ApiError(404, "Question not found");
  if (!canManageDocument(question, req.user)) throw new ApiError(403, "You can only delete your own questions");
  question.isArchived = true;
  await question.save();
  if (question.quiz) await Quiz.findByIdAndUpdate(question.quiz, { $pull: { questions: question._id } });
  res.json({ message: "Question archived" });
});
