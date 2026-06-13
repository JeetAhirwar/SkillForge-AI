import Attempt from "../models/Attempt.js";
import Progress from "../models/Progress.js";
import Quiz from "../models/Quiz.js";
import Revision from "../models/Revision.js";

const PASSING_SCORE = 60;

const percent = (value, total) => (total > 0 ? Math.round((value / total) * 100) : 0);

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dayKey = (date) => date.toISOString().slice(0, 10);

const getLongestStreak = (attempts) => {
  const days = [...new Set(attempts.map((attempt) => dayKey(startOfDay(attempt.completedAt || attempt.createdAt))))].sort();
  let longest = 0;
  let current = 0;
  let previous = null;

  for (const key of days) {
    const currentDate = new Date(`${key}T00:00:00.000Z`);
    const diffDays = previous ? Math.round((currentDate - previous) / 86400000) : 1;
    current = diffDays === 1 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = currentDate;
  }

  return longest;
};

const buildWeeklyActivity = (attempts, revisions) => {
  const today = startOfDay(new Date());
  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = dayKey(date);
    return {
      date: key.slice(5),
      attempts: attempts.filter((attempt) => dayKey(startOfDay(attempt.completedAt || attempt.createdAt)) === key).length,
      revisions: revisions.filter((revision) =>
        revision.schedule.some((slot) => slot.completedAt && dayKey(startOfDay(slot.completedAt)) === key)
      ).length
    };
  });
};

export const getStudentAnalytics = async (student) => {
  const [attempts, revisions] = await Promise.all([
    Attempt.find({ student: student._id })
      .populate("quiz", "title subject topLevelCategory subjectArea courseCode courseTitle moduleName")
      .sort({ completedAt: 1, createdAt: 1 }),
    Revision.find({ student: student._id }).populate("question", "subject topic courseCode subjectArea topLevelCategory")
  ]);

  const totalQuestionsAnswered = attempts.reduce((sum, attempt) => sum + attempt.totalQuestions, 0);
  const totalCorrectAnswers = attempts.reduce((sum, attempt) => sum + attempt.correctAnswers, 0);
  const totalIncorrectAnswers = Math.max(totalQuestionsAnswered - totalCorrectAnswers, 0);
  const scores = attempts.map((attempt) => attempt.accuracy || attempt.score || 0);
  const completedRevisionSlots = revisions.flatMap((item) => item.schedule).filter((slot) => slot.completed).length;
  const totalRevisionSlots = revisions.flatMap((item) => item.schedule).length;

  const subjectBuckets = new Map();
  for (const attempt of attempts) {
    const label = attempt.quiz?.subjectArea || attempt.quiz?.subject || "General";
    const bucket = subjectBuckets.get(label) || { subject: label, correct: 0, total: 0, attempts: 0 };
    bucket.correct += attempt.correctAnswers;
    bucket.total += attempt.totalQuestions;
    bucket.attempts += 1;
    subjectBuckets.set(label, bucket);
  }

  return {
    overview: {
      totalQuizzesAttempted: attempts.length,
      totalQuestionsAnswered,
      averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
      highestScore: scores.length ? Math.max(...scores) : 0,
      lowestScore: scores.length ? Math.min(...scores) : 0,
      totalCorrectAnswers,
      totalIncorrectAnswers,
      revisionPendingCount: revisions.filter((item) => item.status !== "completed").length,
      revisionCompletedCount: revisions.filter((item) => item.status === "completed").length,
      currentStreak: student.streak || 0,
      longestStreak: Math.max(student.longestStreak || 0, getLongestStreak(attempts))
    },
    charts: {
      scoreTrend: attempts.slice(-12).map((attempt, index) => ({
        name: attempt.quiz?.moduleName || attempt.quiz?.title || `Quiz ${index + 1}`,
        score: attempt.accuracy || 0
      })),
      subjectAccuracy: [...subjectBuckets.values()].map((bucket) => ({
        subject: bucket.subject,
        accuracy: percent(bucket.correct, bucket.total),
        attempts: bucket.attempts
      })),
      revisionCompletion: [
        { name: "Completed", value: completedRevisionSlots },
        { name: "Pending", value: Math.max(totalRevisionSlots - completedRevisionSlots, 0) }
      ],
      weeklyActivity: buildWeeklyActivity(attempts, revisions)
    }
  };
};

const buildProgressPayload = ({ studentId, scope, key, label, quizzes, attempts, revisions, meta = {} }) => {
  const quizIds = new Set(quizzes.map((quiz) => String(quiz._id)));
  const attemptsForScope = attempts.filter((attempt) => quizIds.has(String(attempt.quiz?._id || attempt.quiz)));
  const attemptedQuizIds = new Set(attemptsForScope.map((attempt) => String(attempt.quiz?._id || attempt.quiz)));
  const bestByQuiz = new Map();

  for (const attempt of attemptsForScope) {
    const quizId = String(attempt.quiz?._id || attempt.quiz);
    bestByQuiz.set(quizId, Math.max(bestByQuiz.get(quizId) || 0, attempt.accuracy || 0));
  }

  const totalQuestions = quizzes.reduce((sum, quiz) => sum + (quiz.questions?.length || 0), 0);
  const answeredQuestions = attemptsForScope.reduce((sum, attempt) => sum + attempt.totalQuestions, 0);
  const relevantRevisions = revisions.filter((revision) => quizIds.has(String(revision.quiz?._id || revision.quiz)));
  const revisionSlots = relevantRevisions.flatMap((revision) => revision.schedule);
  const revisionCompletionPercent = percent(revisionSlots.filter((slot) => slot.completed).length, revisionSlots.length);
  const quizCompletionPercent = percent([...bestByQuiz.values()].filter((score) => score >= PASSING_SCORE).length, quizzes.length);
  const questionCoveragePercent = percent(Math.min(answeredQuestions, totalQuestions), totalQuestions);
  const progressPercent = Math.round((quizCompletionPercent * 0.5) + (questionCoveragePercent * 0.3) + (revisionCompletionPercent * 0.2));

  return {
    student: studentId,
    scope,
    key,
    label,
    ...meta,
    progressPercent,
    quizCompletionPercent,
    questionCoveragePercent,
    revisionCompletionPercent,
    attemptedQuizzes: attemptedQuizIds.size,
    totalQuizzes: quizzes.length,
    answeredQuestions,
    totalQuestions,
    modules: quizzes.map((quiz) => {
      const quizId = String(quiz._id);
      const bestScore = bestByQuiz.get(quizId) || 0;
      return {
        quiz: quiz._id,
        moduleName: quiz.moduleName || quiz.topics?.[0] || quiz.title,
        attempted: attemptedQuizIds.has(quizId),
        bestScore,
        passed: bestScore >= PASSING_SCORE,
        completedAt: attemptsForScope.find((attempt) => String(attempt.quiz?._id || attempt.quiz) === quizId)?.completedAt
      };
    })
  };
};

export const syncStudentProgress = async (studentId) => {
  const [quizzes, attempts, revisions] = await Promise.all([
    Quiz.find({ isPublished: true }).populate("questions", "_id").sort({ courseCode: 1, moduleName: 1 }),
    Attempt.find({ student: studentId }).populate("quiz", "_id"),
    Revision.find({ student: studentId }).populate("quiz", "_id")
  ]);

  const progressPayloads = [];
  const subjectGroups = new Map();
  const courseGroups = new Map();

  for (const quiz of quizzes) {
    const subjectKey = quiz.topLevelCategory || quiz.subject || "General";
    if (!subjectGroups.has(subjectKey)) subjectGroups.set(subjectKey, []);
    subjectGroups.get(subjectKey).push(quiz);

    if (quiz.courseCode) {
      if (!courseGroups.has(quiz.courseCode)) courseGroups.set(quiz.courseCode, []);
      courseGroups.get(quiz.courseCode).push(quiz);
    }
  }

  for (const [subject, subjectQuizzes] of subjectGroups.entries()) {
    progressPayloads.push(buildProgressPayload({
      studentId,
      scope: "subject",
      key: subject,
      label: subject,
      quizzes: subjectQuizzes,
      attempts,
      revisions,
      meta: { topLevelCategory: subject }
    }));
  }

  for (const [courseCode, courseQuizzes] of courseGroups.entries()) {
    const firstQuiz = courseQuizzes[0];
    progressPayloads.push(buildProgressPayload({
      studentId,
      scope: "course",
      key: courseCode,
      label: `${courseCode} - ${firstQuiz.courseTitle || firstQuiz.subjectArea || firstQuiz.subject}`,
      quizzes: courseQuizzes,
      attempts,
      revisions,
      meta: {
        topLevelCategory: firstQuiz.topLevelCategory,
        courseCode,
        courseTitle: firstQuiz.courseTitle,
        subjectArea: firstQuiz.subjectArea || firstQuiz.subject
      }
    }));
  }

  await Promise.all(progressPayloads.map((payload) =>
    Progress.findOneAndUpdate(
      { student: studentId, scope: payload.scope, key: payload.key },
      payload,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  ));

  return Progress.find({ student: studentId }).sort({ scope: 1, label: 1 });
};
