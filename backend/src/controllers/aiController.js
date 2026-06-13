import Category from "../models/Category.js";
import Question from "../models/Question.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { makeBankId, makeQuestionHash, syncSubjectRepository } from "../services/questionBankService.js";
import { formatGeneratedQuestions, generateQuestionsFromPdf, generateQuestionsFromText } from "../services/aiQuizService.js";

export const generateMcqs = asyncHandler(async (req, res) => {
  const questions = await generateQuestionsFromText({
    text: req.body.text || "uploaded notes",
    subject: req.body.subject || "Cloud Computing",
    courseCode: req.body.courseCode || "CSIT802",
    topic: req.body.topic || req.body.moduleName || "General",
    moduleName: req.body.moduleName,
    difficulty: req.body.difficulty,
    count: req.body.count || 2
  });
  res.json({
    provider: "mock",
    message: "Mock generator only. Replace aiQuizService with OpenAI logic later.",
    questions
  });
});

export const generateFromText = asyncHandler(async (req, res) => {
  const questions = await generateQuestionsFromText(req.body);
  res.json({ provider: "mock", warning: "Mock generation only. No paid AI API was called.", questions });
});

export const generateFromPdf = asyncHandler(async (req, res) => {
  const questions = await generateQuestionsFromPdf(req.body);
  res.json({ provider: "mock", warning: "PDF upload is placeholder-only. No file extraction or paid AI API was called.", questions });
});

export const saveGeneratedQuestions = asyncHandler(async (req, res) => {
  const approved = formatGeneratedQuestions(req.body.questions || []).filter((question) => question.approved !== false);
  const imported = [];
  const skipped = [];

  for (const question of approved) {
    if (!question.valid) {
      skipped.push({ question: question.questionText, reason: question.errors.join("; ") });
      continue;
    }

    const duplicateHash = makeQuestionHash({
      subject: question.subject,
      topic: question.topic,
      questionText: question.questionText
    });
    const existing = await Question.findOne({ duplicateHash });
    if (existing) {
      skipped.push({ question: question.questionText, reason: "duplicate" });
      continue;
    }

    const category = await Category.findOneAndUpdate(
      { name: question.topLevelCategory || question.subject },
      { name: question.topLevelCategory || question.subject, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    imported.push(await Question.create({
      bankId: makeBankId(question.subject),
      importedId: question.tempId,
      type: "mcq",
      topLevelCategory: question.topLevelCategory || question.subject,
      courseCode: question.courseCode || "",
      courseTitle: question.courseTitle || "",
      subjectArea: question.subjectArea || question.subject,
      moduleName: question.moduleName || question.topic,
      category: category._id,
      subject: question.subject,
      topic: question.topic,
      difficulty: question.difficulty || "Intermediate",
      questionText: question.questionText,
      options: question.options,
      correctOption: question.correctOption,
      explanation: question.explanation,
      tags: question.tags || [],
      duplicateHash,
      source: "ai",
      createdBy: req.user._id
    }));
  }

  if (!approved.length) throw new ApiError(422, "No approved questions were submitted");
  await Promise.all([...new Set(imported.map((item) => item.subject))].map(syncSubjectRepository));
  res.status(201).json({ imported, skipped, counts: { imported: imported.length, skipped: skipped.length } });
});
