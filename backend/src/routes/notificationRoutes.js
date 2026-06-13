import express from "express";
import { createManualNotification, listActivity, listNotifications, markAllRead, markNotificationRead, notificationRules } from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get("/notifications", protect, listNotifications);
router.post("/notifications", protect, notificationRules, validate, createManualNotification);
router.patch("/notifications/read-all", protect, markAllRead);
router.patch("/notifications/:id/read", protect, markNotificationRead);
router.get("/activity", protect, listActivity);

export default router;
