import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["quiz_assigned", "quiz_due_soon", "quiz_completed", "certificate_earned", "revision_pending", "teacher_feedback", "admin_announcement"],
      required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: String,
    readAt: Date,
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
