import Revision from "../models/Revision.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listRevisions = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({ student: req.user._id }).populate("question").populate("quiz", "title");
  res.json({ revisions });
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
  res.json({ revision });
});
