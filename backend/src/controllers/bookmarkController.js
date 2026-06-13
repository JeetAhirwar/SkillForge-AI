import Bookmark from "../models/Bookmark.js";
import Question from "../models/Question.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../services/notificationService.js";

const findQuestion = async (id) => {
  const query = id.match(/^[0-9a-fA-F]{24}$/)
    ? { $or: [{ _id: id }, { bankId: id }, { importedId: id }] }
    : { $or: [{ bankId: id }, { importedId: id }] };
  return Question.findOne({ ...query, isArchived: false });
};

const bookmarkPayload = (bookmark) => ({
  _id: bookmark._id,
  note: bookmark.note || "",
  createdAt: bookmark.createdAt,
  question: bookmark.question && {
    _id: bookmark.question._id,
    bankId: bookmark.question.bankId,
    subject: bookmark.question.subject,
    subjectArea: bookmark.question.subjectArea,
    courseCode: bookmark.question.courseCode,
    topic: bookmark.question.topic,
    difficulty: bookmark.question.difficulty,
    questionText: bookmark.question.questionText,
    options: bookmark.question.options,
    type: bookmark.question.type,
    caseStudyTitle: bookmark.question.caseStudyTitle
  }
});

export const listBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ student: req.user._id })
    .populate("question")
    .sort({ createdAt: -1 });
  res.json({ bookmarks: bookmarks.filter((item) => item.question && !item.question.isArchived).map(bookmarkPayload) });
});

export const createBookmark = asyncHandler(async (req, res) => {
  const questionId = req.body.questionId || req.body.bankId;
  if (!questionId) throw new ApiError(422, "questionId is required");

  const question = await findQuestion(String(questionId));
  if (!question) throw new ApiError(404, "Question not found");

  const bookmark = await Bookmark.findOneAndUpdate(
    { student: req.user._id, question: question._id },
    { note: req.body.note || "" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).populate("question");

  await logActivity({
    user: req.user._id,
    type: "bookmark_added",
    title: "Question bookmarked",
    message: question.questionText,
    link: "/bookmarks",
    metadata: { question: question._id }
  });

  res.status(201).json({ bookmark: bookmarkPayload(bookmark) });
});

export const deleteBookmark = asyncHandler(async (req, res) => {
  const id = String(req.params.id);
  const question = await findQuestion(id);
  const filter = question
    ? { student: req.user._id, question: question._id }
    : { _id: id, student: req.user._id };
  await Bookmark.deleteOne(filter);
  res.json({ message: "Bookmark removed" });
});
