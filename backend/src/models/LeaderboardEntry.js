import mongoose from "mongoose";

const leaderboardEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    scope: { type: String, enum: ["overall", "subject", "course", "weekly", "monthly"], required: true },
    key: { type: String, default: "overall" },
    xp: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    rank: Number
  },
  { timestamps: true }
);

leaderboardEntrySchema.index({ scope: 1, key: 1, xp: -1 });
leaderboardEntrySchema.index({ user: 1, scope: 1, key: 1 }, { unique: true });

export default mongoose.model("LeaderboardEntry", leaderboardEntrySchema);
