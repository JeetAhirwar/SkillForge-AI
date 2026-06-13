import { body } from "express-validator";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Attempt from "../models/Attempt.js";
import Certificate from "../models/Certificate.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureCertificateForAttempt } from "../services/certificateService.js";
import { awardXP, evaluateBadges } from "../services/gamificationService.js";
import { createNotification, logActivity } from "../services/notificationService.js";
import { upsertRevisionForWrongAnswer } from "../services/revisionService.js";

export const quizRules = [
  body("title").trim().isLength({ min: 3 }),
  body("category").isMongoId(),
  body("subject").trim().notEmpty(),
  body("questions").optional().isArray()
];

export const listQuizzes = asyncHandler(async (req, res) => {
  const { category, difficulty, subject, courseCode, topLevelCategory } = req.query;
  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (subject) filter.subject = new RegExp(subject, "i");
  if (courseCode) filter.courseCode = new RegExp(courseCode, "i");
  if (topLevelCategory) filter.topLevelCategory = new RegExp(topLevelCategory, "i");
  const quizzes = await Quiz.find(filter).populate("category", "name color").populate("questions", "_id");
  res.json({ quizzes });
});

export const getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate("category", "name color").populate("questions");
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (req.user.role === "student" && !quiz.isPublished) throw new ApiError(403, "This quiz is not available");

  if (req.user.role === "student") {
    const safeQuiz = quiz.toObject();
    safeQuiz.questions = safeQuiz.questions.map(({ correctOption, explanation, ...question }) => question);
    return res.json({ quiz: safeQuiz });
  }

  res.json({ quiz });
});

export const createQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.create({ ...req.body, createdBy: req.user._id });
  if (req.body.questions?.length) {
    const questions = await Question.insertMany(
      req.body.questions.map((q) => ({ ...q, quiz: quiz._id, category: quiz.category, subject: quiz.subject, createdBy: req.user._id }))
    );
    quiz.questions = questions.map((q) => q._id);
    await quiz.save();
  }
  res.status(201).json({ quiz: await quiz.populate("questions") });
});

export const submitAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate("questions");
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (!quiz.isPublished) throw new ApiError(403, "This quiz is not available");

  const answers = quiz.questions.map((question) => {
    const incoming = req.body.answers?.find((a) => String(a.question) === String(question._id));
    const selectedOption = Number.isInteger(incoming?.selectedOption) ? incoming.selectedOption : -1;
    return {
      question: question._id,
      selectedOption,
      isCorrect: selectedOption === question.correctOption,
      timeTakenSeconds: incoming?.timeTakenSeconds || 0
    };
  });

  const correctAnswers = answers.filter((a) => a.isCorrect).length;
  const accuracy = quiz.questions.length ? Math.round((correctAnswers / quiz.questions.length) * 100) : 0;
  const attempt = await Attempt.create({
    student: req.user._id,
    quiz: quiz._id,
    answers,
    score: accuracy,
    accuracy,
    totalQuestions: quiz.questions.length,
    correctAnswers
  });

  for (const answer of answers.filter((a) => !a.isCorrect)) {
    const question = quiz.questions.find((q) => String(q._id) === String(answer.question));
    await upsertRevisionForWrongAnswer({ student: req.user._id, question, quiz: quiz._id });
  }

  req.user.streak = req.user.lastPracticeDate?.toDateString() === new Date().toDateString() ? req.user.streak : req.user.streak + 1;
  req.user.longestStreak = Math.max(req.user.longestStreak || 0, req.user.streak);
  req.user.lastPracticeDate = new Date();
  await req.user.save();
  await awardXP({ userId: req.user._id, action: "quiz_completed", reason: `Completed ${quiz.title}`, metadata: { quiz: quiz._id, attempt: attempt._id } });
  if (accuracy >= 90) await awardXP({ userId: req.user._id, action: "high_score", reason: `High score in ${quiz.title}`, metadata: { quiz: quiz._id, attempt: attempt._id, score: accuracy } });
  if (req.user.streak > 1) await awardXP({ userId: req.user._id, action: "daily_streak", reason: `${req.user.streak} day streak`, metadata: { streak: req.user.streak } });

  let certificate = null;
  if (accuracy >= quiz.certificateEligibleScore) {
    certificate = await ensureCertificateForAttempt({ attempt, quiz, student: req.user });
  }

  await logActivity({
    user: req.user._id,
    type: "quiz_attempt",
    title: "Quiz completed",
    message: `${quiz.title} completed with ${accuracy}%`,
    link: `/quiz/${attempt._id}/review`,
    metadata: { quiz: quiz._id, attempt: attempt._id, score: accuracy }
  });
  await createNotification({
    user: req.user._id,
    type: "quiz_completed",
    title: "Quiz completed",
    message: `${quiz.title} submitted. Score: ${accuracy}%`,
    link: `/quiz/${attempt._id}/review`,
    metadata: { quiz: quiz._id, attempt: attempt._id, score: accuracy }
  });
  if (certificate) {
    await createNotification({
      user: req.user._id,
      type: "certificate_earned",
      title: "Certificate earned",
      message: `You earned a certificate for ${quiz.title}.`,
      link: "/certificates",
      metadata: { certificate: certificate._id, quiz: quiz._id }
    });
    await logActivity({
      user: req.user._id,
      type: "certificate_earned",
      title: "Certificate earned",
      message: `${quiz.title} certificate unlocked`,
      link: "/certificates",
      metadata: { certificate: certificate._id, quiz: quiz._id }
    });
  }
  await evaluateBadges(req.user._id);

  const populatedAttempt = await Attempt.findById(attempt._id).populate({
    path: "answers.question",
    select: "questionText options correctOption explanation subject topic courseCode module type caseStudyTitle caseStudyText"
  });
  res.status(201).json({ attempt: populatedAttempt, certificate });
});

export const reviewAttempt = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.id, student: req.user._id })
    .populate("quiz", "title subject courseCode courseTitle subjectArea module moduleName isCaseStudy caseStudyTitle caseStudyText caseStudyCount")
    .populate({
      path: "answers.question",
      select: "questionText options correctOption explanation subject topic courseCode module type caseStudyTitle caseStudyText"
    });

  if (!attempt) throw new ApiError(404, "Attempt not found");
  res.json({ attempt });
});
