import mongoose from "mongoose";

const interviewQuestionSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      enum: ["technical", "hr", "viva", "scenario"],
      required: true
    },
    question: { type: String, required: true },
    subjectArea: String,
    courseCode: String,
    moduleName: String,
    difficulty: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
    tags: [String],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ section: 1, courseCode: 1, moduleName: 1 });

export default mongoose.model("InterviewQuestion", interviewQuestionSchema);
