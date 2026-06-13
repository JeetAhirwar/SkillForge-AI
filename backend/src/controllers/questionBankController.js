import { body } from "express-validator";
import Bookmark from "../models/Bookmark.js";
import Question from "../models/Question.js";
import Revision from "../models/Revision.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  bankPayload,
  exportQuestions,
  importQuestions,
  listFileBankQuestions,
  makeQuestionHash,
  normalizeQuestionInput,
  syncSubjectRepository,
  validateQuestionInput
} from "../services/questionBankService.js";

export const questionRules = [
  body("subject").optional().trim().notEmpty(),
  body("topic").optional().trim().notEmpty(),
  body("question").optional().trim().notEmpty(),
  body("questionText").optional().trim().notEmpty(),
  body("options").optional().isArray({ min: 2 }),
  body("difficulty").optional().isIn(["Beginner", "Intermediate", "Advanced"])
];

const queryFilter = (query) => {
  const filter = { isArchived: false };
  if (query.subject) filter.subject = new RegExp(query.subject, "i");
  if (query.topic) filter.topic = new RegExp(query.topic, "i");
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.search) filter.$text = { $search: query.search };
  if (query.tags) filter.tags = { $in: String(query.tags).split(",").map((tag) => new RegExp(tag.trim(), "i")) };
  return filter;
};

const hideAnswerFields = (question) => {
  const { correctAnswer, answerKey, explanation, ...safeQuestion } = question;
  return safeQuestion;
};

const applyQuestionVisibility = (questions, user) =>
  ["teacher", "admin"].includes(user.role) ? questions : questions.map(hideAnswerFields);

export const listQuestions = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 25, 100);
  const filter = queryFilter(req.query);
  const fileQuestions = await listFileBankQuestions(req.query);
  const [questions, total] = await Promise.all([
    Question.find(filter).sort({ subject: 1, topic: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Question.countDocuments(filter)
  ]);
  const merged = [...fileQuestions, ...questions.map(bankPayload)];
  const paginated = merged.slice((page - 1) * limit, page * limit);
  const totalQuestions = fileQuestions.length ? fileQuestions.length + total : total;
  res.json({ questions: applyQuestionVisibility(paginated, req.user), pagination: { page, limit, total: totalQuestions, pages: Math.ceil(totalQuestions / limit) } });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const { imported, skipped } = await importQuestions({ questions: [req.body], createdBy: req.user._id });
  if (!imported.length) throw new ApiError(422, skipped[0]?.reason || "Question could not be imported");
  res.status(201).json({ question: bankPayload(imported[0]), skipped });
});

export const bulkImport = asyncHandler(async (req, res) => {
  const { imported, skipped } = await importQuestions({
    questions: req.body.questions,
    csv: req.body.csv,
    subject: req.body.subject,
    createdBy: req.user._id
  });
  res.status(201).json({ imported: imported.map(bankPayload), skipped, counts: { imported: imported.length, skipped: skipped.length } });
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findOne({ bankId: req.params.id, isArchived: false });
  if (!question) throw new ApiError(404, "Question not found");

  const normalized = normalizeQuestionInput({ ...bankPayload(question), ...req.body }, question.subject);
  const errors = validateQuestionInput(normalized);
  if (errors.length) throw new ApiError(422, errors.join("; "));

  const duplicateHash = makeQuestionHash(normalized);
  const duplicate = await Question.findOne({ duplicateHash, _id: { $ne: question._id } });
  if (duplicate) throw new ApiError(409, "Duplicate question already exists");

  Object.assign(question, normalized, { duplicateHash });
  await question.save();
  await syncSubjectRepository(question.subject);
  res.json({ question: bankPayload(question) });
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findOneAndUpdate({ bankId: req.params.id }, { isArchived: true }, { new: true });
  if (!question) throw new ApiError(404, "Question not found");
  await syncSubjectRepository(question.subject);
  res.json({ message: "Question archived", question: bankPayload(question) });
});

export const exportBank = asyncHandler(async (req, res) => {
  const format = req.query.format === "csv" ? "csv" : "json";
  const payload = await exportQuestions({ subject: req.query.subject, format });
  if (format === "csv") {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=question-bank.csv");
    return res.send(payload);
  }
  res.json({ questions: payload });
});

export const randomPractice = asyncHandler(async (req, res) => {
  const size = Math.min(Number(req.query.size) || 10, 50);
  const match = queryFilter(req.query);
  const fileQuestions = await listFileBankQuestions(req.query);
  const mongoQuestions = await Question.aggregate([{ $match: match }, { $sample: { size } }]);
  const pool = [...fileQuestions, ...mongoQuestions.map(bankPayload)];
  const questions = pool.sort(() => Math.random() - 0.5).slice(0, size);
  res.json({ questions: applyQuestionVisibility(questions, req.user) });
});

export const wrongPractice = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({ student: req.user._id, status: "pending" }).populate("question");
  const questions = revisions.filter((item) => item.question && !item.question.isArchived).map((item) => bankPayload(item.question));
  res.json({ questions: applyQuestionVisibility(questions, req.user) });
});

export const bookmarkQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findOne({ bankId: req.params.id, isArchived: false });
  if (!question) throw new ApiError(404, "Question not found");
  const bookmark = await Bookmark.findOneAndUpdate(
    { student: req.user._id, question: question._id },
    { note: req.body.note || "" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.status(201).json({ bookmark });
});

export const removeBookmark = asyncHandler(async (req, res) => {
  const question = await Question.findOne({ bankId: req.params.id });
  if (question) await Bookmark.deleteOne({ student: req.user._id, question: question._id });
  res.json({ message: "Bookmark removed" });
});

export const listBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ student: req.user._id }).populate("question");
  const questions = bookmarks.filter((item) => item.question && !item.question.isArchived).map((item) => bankPayload(item.question));
  res.json({ questions: applyQuestionVisibility(questions, req.user) });
});
