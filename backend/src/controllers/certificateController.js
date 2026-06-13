import Attempt from "../models/Attempt.js";
import Certificate from "../models/Certificate.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { certificatePayload, ensureCertificateForAttempt, getCertificateBuckets } from "../services/certificateService.js";
import { awardXP, evaluateBadges } from "../services/gamificationService.js";
import { createNotification, logActivity } from "../services/notificationService.js";

const populateCertificate = (query) =>
  query
    .populate("student", "name email")
    .populate("quiz", "title courseCode courseTitle subjectArea moduleName")
    .populate("attempt", "accuracy completedAt");

export const listCertificates = asyncHandler(async (req, res) => {
  const buckets = await getCertificateBuckets(req.user._id);
  res.json(buckets);
});

export const generateCertificate = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.body.attemptId, student: req.user._id }).populate("quiz");
  if (!attempt) throw new ApiError(404, "Attempt not found");
  const certificate = await ensureCertificateForAttempt({ attempt, quiz: attempt.quiz, student: req.user });
  if (!certificate) throw new ApiError(422, "This attempt is not certificate eligible");
  await createNotification({
    user: req.user._id,
    type: "certificate_earned",
    title: "Certificate generated",
    message: `Certificate generated for ${attempt.quiz?.title || "quiz"}.`,
    link: "/certificates",
    metadata: { certificate: certificate._id, attempt: attempt._id }
  });
  await logActivity({
    user: req.user._id,
    type: "certificate_earned",
    title: "Certificate generated",
    message: attempt.quiz?.title || "Certificate generated",
    link: "/certificates",
    metadata: { certificate: certificate._id, attempt: attempt._id }
  });
  await awardXP({ userId: req.user._id, action: "certificate_earned", reason: "Certificate generated", metadata: { certificate: certificate._id } });
  await evaluateBadges(req.user._id);
  const populated = await populateCertificate(Certificate.findById(certificate._id));
  res.status(201).json({ certificate: certificatePayload(populated) });
});

export const getCertificate = asyncHandler(async (req, res) => {
  const certificate = await populateCertificate(Certificate.findOne({ _id: req.params.id, student: req.user._id }));
  if (!certificate) throw new ApiError(404, "Certificate not found");
  res.json({ certificate: certificatePayload(certificate) });
});

export const verifyCertificate = asyncHandler(async (req, res) => {
  const certificate = await populateCertificate(Certificate.findOne({ certificateId: req.params.certificateId }));
  if (!certificate) throw new ApiError(404, "Certificate not found");
  res.json({ valid: true, certificate: certificatePayload(certificate) });
});
