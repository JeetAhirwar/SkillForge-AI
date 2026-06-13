import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: {
      type: String,
      enum: ["quiz_attempt", "revision_completed", "bookmark_added", "certificate_earned", "interview_practice_completed", "quiz_assigned"],
      required: true
    },
    title: { type: String, required: true },
    message: String,
    link: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("ActivityLog", activityLogSchema);
