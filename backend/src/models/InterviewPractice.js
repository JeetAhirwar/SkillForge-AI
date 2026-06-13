import mongoose from "mongoose";

const interviewPracticeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewQuestion", required: true },
    practiced: { type: Boolean, default: false },
    practicedAt: Date,
    bookmarked: { type: Boolean, default: false },
    bookmarkedAt: Date
  },
  { timestamps: true }
);

interviewPracticeSchema.index({ student: 1, question: 1 }, { unique: true });

export default mongoose.model("InterviewPractice", interviewPracticeSchema);
