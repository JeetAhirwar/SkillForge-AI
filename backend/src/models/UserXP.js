import mongoose from "mongoose";

const userXPSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: {
      type: String,
      enum: ["quiz_completed", "high_score", "revision_completed", "daily_streak", "interview_practice", "certificate_earned", "manual"],
      required: true
    },
    points: { type: Number, required: true },
    reason: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

userXPSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("UserXP", userXPSchema);
