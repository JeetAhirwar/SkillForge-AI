import { getPlacementReadiness } from "../services/readinessService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReadiness = asyncHandler(async (req, res) => {
  const readiness = await getPlacementReadiness(req.user._id);
  res.json({ readiness });
});
