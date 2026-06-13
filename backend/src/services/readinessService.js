import Attempt from "../models/Attempt.js";
import Bookmark from "../models/Bookmark.js";
import InterviewPractice from "../models/InterviewPractice.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import Progress from "../models/Progress.js";
import Revision from "../models/Revision.js";
import { syncStudentProgress } from "./analyticsService.js";
import { ensureInterviewQuestions } from "./interviewService.js";

const percent = (value, total) => (total > 0 ? Math.round((value / total) * 100) : 0);

const weightedScore = ({ quizAccuracy, quizCompletion, revisionCompletion, bookmarkWrongPractice, interviewPracticeCompletion }) =>
  Math.round(
    quizAccuracy * 0.35 +
    quizCompletion * 0.2 +
    revisionCompletion * 0.2 +
    bookmarkWrongPractice * 0.1 +
    interviewPracticeCompletion * 0.15
  );

const buildSuggestions = ({ breakdown, courseProgress }) => {
  const suggestions = [];
  if (breakdown.quizCompletion < 70) suggestions.push("Attempt remaining quizzes");
  if (breakdown.revisionCompletion < 70) suggestions.push("Complete pending revision slots");
  if (breakdown.bookmarkWrongPractice < 60) suggestions.push("Practice more wrong questions");
  if (breakdown.interviewPracticeCompletion < 70) suggestions.push("Complete interview practice");
  const weakCourse = courseProgress.find((course) => course.progressPercent < 70);
  if (weakCourse?.courseCode === "CSIT802") suggestions.push("Revise Cloud Security module");
  return suggestions.length ? suggestions : ["Maintain your streak and keep reviewing weak areas"];
};

export const getPlacementReadiness = async (studentId) => {
  await ensureInterviewQuestions();
  await syncStudentProgress(studentId);

  const [attempts, revisions, bookmarks, interviewTotal, interviewPracticed, progress] = await Promise.all([
    Attempt.find({ student: studentId }),
    Revision.find({ student: studentId }),
    Bookmark.countDocuments({ student: studentId }),
    InterviewQuestion.countDocuments({ isActive: true }),
    InterviewPractice.countDocuments({ student: studentId, practiced: true }),
    Progress.find({ student: studentId }).sort({ scope: 1, label: 1 })
  ]);

  const averageAccuracy = attempts.length
    ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / attempts.length)
    : 0;
  const courseProgress = progress.filter((item) => item.scope === "course");
  const subjectProgress = progress.filter((item) => item.scope === "subject");
  const quizCompletion = courseProgress.length
    ? Math.round(courseProgress.reduce((sum, item) => sum + item.quizCompletionPercent, 0) / courseProgress.length)
    : 0;
  const revisionSlots = revisions.flatMap((revision) => revision.schedule);
  const revisionCompletion = percent(revisionSlots.filter((slot) => slot.completed).length, revisionSlots.length);
  const wrongMastery = percent(revisions.filter((revision) => revision.status === "completed").length, revisions.length);
  const bookmarkEngagement = Math.min(bookmarks * 10, 100);
  const bookmarkWrongPractice = Math.round(wrongMastery * 0.7 + bookmarkEngagement * 0.3);
  const interviewPracticeCompletion = percent(interviewPracticed, interviewTotal);

  const breakdown = {
    quizAccuracy: averageAccuracy,
    quizCompletion,
    revisionCompletion,
    bookmarkWrongPractice,
    interviewPracticeCompletion
  };
  const overallScore = weightedScore(breakdown);
  const cyberSecurity = subjectProgress.find((item) => item.key === "Cyber Security");
  const csit802 = courseProgress.find((item) => item.courseCode === "CSIT802");
  const csit803 = courseProgress.find((item) => item.courseCode === "CSIT803");

  return {
    overallScore,
    breakdown,
    weights: {
      quizAccuracy: 35,
      quizCompletion: 20,
      revisionCompletion: 20,
      bookmarkWrongPractice: 10,
      interviewPracticeCompletion: 15
    },
    courseWise: [
      { label: "Cyber Security Readiness", score: cyberSecurity?.progressPercent || 0 },
      { label: "CSIT802 Readiness", score: csit802?.progressPercent || 0 },
      { label: "Future CSIT803 Readiness", score: csit803?.progressPercent || 0 }
    ],
    suggestions: buildSuggestions({ breakdown, courseProgress }),
    totals: {
      attempts: attempts.length,
      revisions: revisions.length,
      bookmarks,
      interviewPracticed,
      interviewTotal
    }
  };
};
