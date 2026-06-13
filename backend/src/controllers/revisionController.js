import Revision from "../models/Revision.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { awardXP, evaluateBadges } from "../services/gamificationService.js";
import { logActivity } from "../services/notificationService.js";

const nextPendingSlot = (revision) => revision.schedule.find((slot) => !slot.completed);

const revisionPayload = (revision) => {
  const nextSlot = nextPendingSlot(revision);
  return {
    ...revision.toObject(),
    nextDueDate: nextSlot?.dueDate,
    nextIntervalDays: nextSlot?.intervalDays
  };
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const endOfToday = () => {
  const end = startOfToday();
  end.setDate(end.getDate() + 1);
  return end;
};

export const listRevisions = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({ student: req.user._id }).populate("question").populate("quiz", "title");
  const todayStart = startOfToday();
  const todayEnd = endOfToday();
  const payload = revisions.map(revisionPayload);

  res.json({
    revisions: payload,
    today: payload.filter((item) => item.status !== "completed" && item.nextDueDate && new Date(item.nextDueDate) >= todayStart && new Date(item.nextDueDate) < todayEnd),
    upcoming: payload.filter((item) => item.status !== "completed" && item.nextDueDate && new Date(item.nextDueDate) >= todayEnd),
    overdue: payload.filter((item) => item.status !== "completed" && item.nextDueDate && new Date(item.nextDueDate) < todayStart)
  });
});

export const completeRevision = asyncHandler(async (req, res) => {
  const revision = await Revision.findOne({ _id: req.params.id, student: req.user._id });
  if (!revision) throw new ApiError(404, "Revision item not found");
  const slot = revision.schedule.find((s) => !s.completed);
  if (slot) {
    slot.completed = true;
    slot.completedAt = new Date();
  }
  if (revision.schedule.every((s) => s.completed)) revision.status = "completed";
  await revision.save();
  await logActivity({
    user: req.user._id,
    type: "revision_completed",
    title: "Revision reviewed",
    message: `${revision.topic || "Revision"} marked reviewed`,
    link: "/revision",
    metadata: { revision: revision._id }
  });
  await awardXP({ userId: req.user._id, action: "revision_completed", reason: "Revision reviewed", metadata: { revision: revision._id } });
  await evaluateBadges(req.user._id);
  res.json({ revision });
});

export const listWrongQuestions = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({ student: req.user._id })
    .populate("question")
    .populate("quiz", "title courseCode moduleName");

  const wrongQuestions = revisions
    .filter((item) => item.question && !item.question.isArchived && item.status !== "completed")
    .map((item) => ({
      revisionId: item._id,
      wrongCount: item.wrongCount,
      subject: item.subject,
      topic: item.topic,
      quiz: item.quiz,
      question: {
        _id: item.question._id,
        bankId: item.question.bankId,
        questionText: item.question.questionText,
        options: item.question.options,
        subject: item.question.subject,
        subjectArea: item.question.subjectArea,
        courseCode: item.question.courseCode,
        topic: item.question.topic,
        difficulty: item.question.difficulty,
        type: item.question.type,
        caseStudyTitle: item.question.caseStudyTitle
      }
    }));

  res.json({ wrongQuestions });
});

export const markWrongQuestionMastered = asyncHandler(async (req, res) => {
  const revision = await Revision.findOne({ _id: req.params.id, student: req.user._id });
  if (!revision) throw new ApiError(404, "Revision item not found");
  revision.status = "completed";
  revision.schedule.forEach((slot) => {
    if (!slot.completed) {
      slot.completed = true;
      slot.completedAt = new Date();
    }
  });
  await revision.save();
  await logActivity({
    user: req.user._id,
    type: "revision_completed",
    title: "Wrong question mastered",
    message: `${revision.topic || "Question"} marked mastered`,
    link: "/revision/wrong-questions",
    metadata: { revision: revision._id }
  });
  await awardXP({ userId: req.user._id, action: "revision_completed", reason: "Wrong question mastered", metadata: { revision: revision._id } });
  await evaluateBadges(req.user._id);
  res.json({ revision });
});
