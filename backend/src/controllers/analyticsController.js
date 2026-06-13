import { getStudentAnalytics } from "../services/analyticsService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboardAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getStudentAnalytics(req.user);
  res.json({ analytics });
});
