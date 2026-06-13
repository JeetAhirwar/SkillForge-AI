import ActivityLog from "../models/ActivityLog.js";
import Notification from "../models/Notification.js";

export const createNotification = async ({ user, type, title, message, link = "", metadata = {} }) => {
  if (!user) return null;
  return Notification.create({ user, type, title, message, link, metadata });
};

export const createNotifications = async (items = []) => {
  const valid = items.filter((item) => item.user && item.type && item.title && item.message);
  if (!valid.length) return [];
  return Notification.insertMany(valid);
};

export const logActivity = async ({ user, actor, type, title, message = "", link = "", metadata = {} }) => {
  if (!user) return null;
  return ActivityLog.create({ user, actor, type, title, message, link, metadata });
};
