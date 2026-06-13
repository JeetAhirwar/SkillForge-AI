import { syncStudentProgress } from "../services/analyticsService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await syncStudentProgress(req.user._id);
  res.json({
    progress,
    subjects: progress.filter((item) => item.scope === "subject"),
    courses: progress.filter((item) => item.scope === "course")
  });
});
