import InterviewPractice from "../models/InterviewPractice.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import { ensureInterviewQuestions } from "../services/interviewService.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { awardXP, evaluateBadges } from "../services/gamificationService.js";
import { logActivity } from "../services/notificationService.js";

const sections = [
  { key: "technical", label: "Technical Questions" },
  { key: "hr", label: "HR Questions" },
  { key: "viva", label: "Viva Questions" },
  { key: "scenario", label: "Scenario-Based Questions" }
];

const toPayload = (question, state) => ({
  _id: question._id,
  section: question.section,
  question: question.question,
  subjectArea: question.subjectArea,
  courseCode: question.courseCode,
  moduleName: question.moduleName,
  difficulty: question.difficulty,
  tags: question.tags,
  practiced: Boolean(state?.practiced),
  practicedAt: state?.practicedAt,
  bookmarked: Boolean(state?.bookmarked)
});

export const listInterviewQuestions = asyncHandler(async (req, res) => {
  await ensureInterviewQuestions();
  const [questions, states] = await Promise.all([
    InterviewQuestion.find({ isActive: true }).sort({ section: 1, courseCode: 1, moduleName: 1 }),
    InterviewPractice.find({ student: req.user._id })
  ]);
  const stateByQuestion = new Map(states.map((item) => [String(item.question), item]));
  const grouped = sections.map((section) => ({
    ...section,
    questions: questions
      .filter((question) => question.section === section.key)
      .map((question) => toPayload(question, stateByQuestion.get(String(question._id))))
  }));
  const practicedCount = states.filter((item) => item.practiced).length;
  res.json({
    sections: grouped,
    progress: {
      practicedCount,
      totalQuestions: questions.length,
      completionPercent: questions.length ? Math.round((practicedCount / questions.length) * 100) : 0
    }
  });
});

export const markInterviewPracticed = asyncHandler(async (req, res) => {
  const question = await InterviewQuestion.findOne({ _id: req.params.id, isActive: true });
  if (!question) throw new ApiError(404, "Interview question not found");
  const state = await InterviewPractice.findOneAndUpdate(
    { student: req.user._id, question: question._id },
    { practiced: true, practicedAt: new Date() },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await logActivity({
    user: req.user._id,
    type: "interview_practice_completed",
    title: "Interview question practiced",
    message: question.question,
    link: "/interview-practice",
    metadata: { question: question._id, section: question.section }
  });
  await awardXP({ userId: req.user._id, action: "interview_practice", reason: "Interview question practiced", metadata: { question: question._id } });
  await evaluateBadges(req.user._id);
  res.json({ question: toPayload(question, state) });
});

export const bookmarkInterviewQuestion = asyncHandler(async (req, res) => {
  const question = await InterviewQuestion.findOne({ _id: req.params.id, isActive: true });
  if (!question) throw new ApiError(404, "Interview question not found");
  const existing = await InterviewPractice.findOne({ student: req.user._id, question: question._id });
  const nextBookmarked = existing ? !existing.bookmarked : true;
  const state = await InterviewPractice.findOneAndUpdate(
    { student: req.user._id, question: question._id },
    { bookmarked: nextBookmarked, bookmarkedAt: nextBookmarked ? new Date() : undefined },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ question: toPayload(question, state) });
});
