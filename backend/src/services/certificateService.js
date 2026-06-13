import Attempt from "../models/Attempt.js";
import Certificate from "../models/Certificate.js";
import Quiz from "../models/Quiz.js";

export const makeCertificateId = ({ attemptId, studentId }) =>
  `SFAI-${String(attemptId).slice(-6).toUpperCase()}-${String(studentId).slice(-4).toUpperCase()}`;

export const certificatePayload = (certificate) => ({
  _id: certificate._id,
  student: certificate.student,
  quiz: certificate.quiz,
  attempt: certificate.attempt,
  score: certificate.score,
  certificateId: certificate.certificateId,
  issuedAt: certificate.issuedAt,
  downloadUrl: certificate.downloadUrl,
  issuedBy: "SkillForge AI by GhostCode Dynamics"
});

export const ensureCertificateForAttempt = async ({ attempt, quiz, student }) => {
  if (!attempt || !quiz) return null;
  const eligibleScore = quiz.certificateEligibleScore ?? 80;
  if ((attempt.accuracy || attempt.score || 0) < eligibleScore) return null;

  return Certificate.findOneAndUpdate(
    { student: student._id || student, quiz: quiz._id || quiz, attempt: attempt._id },
    {
      student: student._id || student,
      quiz: quiz._id || quiz,
      attempt: attempt._id,
      score: attempt.accuracy || attempt.score,
      certificateId: makeCertificateId({ attemptId: attempt._id, studentId: student._id || student }),
      downloadUrl: `/certificates/print/${makeCertificateId({ attemptId: attempt._id, studentId: student._id || student })}`
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

export const getCertificateBuckets = async (studentId) => {
  const [attempts, certificates, quizzes] = await Promise.all([
    Attempt.find({ student: studentId }).populate("quiz", "title courseCode courseTitle subjectArea moduleName certificateEligibleScore"),
    Certificate.find({ student: studentId })
      .populate("student", "name email")
      .populate("quiz", "title courseCode courseTitle subjectArea moduleName")
      .populate("attempt", "accuracy completedAt")
      .sort({ issuedAt: -1 }),
    Quiz.find({ isPublished: true }).select("title courseCode courseTitle subjectArea moduleName certificateEligibleScore")
  ]);

  const certificateAttemptIds = new Set(certificates.map((certificate) => String(certificate.attempt?._id || certificate.attempt)));
  const attemptedQuizIds = new Set(attempts.map((attempt) => String(attempt.quiz?._id || attempt.quiz)));
  const earnedQuizIds = new Set(certificates.map((certificate) => String(certificate.quiz?._id || certificate.quiz)));

  const eligibleAttempts = attempts.filter((attempt) =>
    (attempt.accuracy || 0) >= (attempt.quiz?.certificateEligibleScore ?? 80) &&
    !certificateAttemptIds.has(String(attempt._id))
  );

  const locked = quizzes
    .filter((quiz) => !earnedQuizIds.has(String(quiz._id)))
    .filter((quiz) => {
      const attempt = attempts.find((item) => String(item.quiz?._id || item.quiz) === String(quiz._id));
      return !attemptedQuizIds.has(String(quiz._id)) || (attempt?.accuracy || 0) < (quiz.certificateEligibleScore ?? 80);
    })
    .map((quiz) => ({
      quiz,
      requiredScore: quiz.certificateEligibleScore ?? 80,
      status: "locked",
      reason: attemptedQuizIds.has(String(quiz._id)) ? "Score below eligibility threshold" : "Quiz not completed yet"
    }));

  return {
    earned: certificates.map(certificatePayload),
    eligible: eligibleAttempts.map((attempt) => ({
      attempt: attempt._id,
      quiz: attempt.quiz,
      score: attempt.accuracy,
      completedAt: attempt.completedAt,
      requiredScore: attempt.quiz?.certificateEligibleScore ?? 80,
      status: "eligible"
    })),
    locked
  };
};
