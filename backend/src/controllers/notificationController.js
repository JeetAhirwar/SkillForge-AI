import { body } from "express-validator";
import ActivityLog from "../models/ActivityLog.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotification, createNotifications } from "../services/notificationService.js";

export const notificationRules = [
  body("title").trim().isLength({ min: 2 }),
  body("message").trim().isLength({ min: 2 }),
  body("type").optional().isIn(["teacher_feedback", "admin_announcement", "quiz_due_soon"]),
  body("recipients").optional().isArray(),
  body("role").optional().isIn(["student", "teacher", "admin", "institute"])
];

const payload = (item) => ({
  _id: item._id,
  type: item.type,
  title: item.title,
  message: item.message,
  link: item.link,
  readAt: item.readAt,
  unread: !item.readAt,
  metadata: item.metadata,
  createdAt: item.createdAt
});

export const listNotifications = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.unread === "true") filter.readAt = { $exists: false };
  if (req.query.type) filter.type = req.query.type;
  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 50, 100));
  const unreadCount = await Notification.countDocuments({ user: req.user._id, readAt: { $exists: false } });
  res.json({ notifications: notifications.map(payload), unreadCount });
});

export const createManualNotification = asyncHandler(async (req, res) => {
  if (!["teacher", "admin", "institute"].includes(req.user.role)) throw new ApiError(403, "You cannot send notifications");
  const type = req.body.type || (req.user.role === "admin" ? "admin_announcement" : "teacher_feedback");
  let recipientIds = req.body.recipients || [];
  if (!recipientIds.length && req.body.role) {
    const users = await User.find({ role: req.body.role, isActive: true }).select("_id");
    recipientIds = users.map((user) => user._id);
  }
  if (!recipientIds.length) throw new ApiError(422, "At least one recipient or role is required");

  const notifications = await createNotifications(recipientIds.map((user) => ({
    user,
    type,
    title: req.body.title,
    message: req.body.message,
    link: req.body.link || "",
    metadata: { createdBy: req.user._id }
  })));
  res.status(201).json({ notifications: notifications.map(payload), count: notifications.length });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { readAt: new Date() },
    { new: true }
  );
  if (!notification) throw new ApiError(404, "Notification not found");
  res.json({ notification: payload(notification) });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany({ user: req.user._id, readAt: { $exists: false } }, { readAt: new Date() });
  res.json({ updated: result.modifiedCount });
});

export const listActivity = asyncHandler(async (req, res) => {
  const activity = await ActivityLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 25, 100));
  res.json({ activity });
});
