import mongoose from "mongoose";

const moduleProgressSchema = new mongoose.Schema(
  {
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
    moduleName: String,
    attempted: { type: Boolean, default: false },
    bestScore: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    completedAt: Date
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    scope: { type: String, enum: ["subject", "course"], required: true },
    key: { type: String, required: true },
    label: { type: String, required: true },
    topLevelCategory: String,
    courseCode: String,
    courseTitle: String,
    subjectArea: String,
    progressPercent: { type: Number, default: 0 },
    quizCompletionPercent: { type: Number, default: 0 },
    questionCoveragePercent: { type: Number, default: 0 },
    revisionCompletionPercent: { type: Number, default: 0 },
    attemptedQuizzes: { type: Number, default: 0 },
    totalQuizzes: { type: Number, default: 0 },
    answeredQuestions: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    modules: [moduleProgressSchema]
  },
  { timestamps: true }
);

progressSchema.index({ student: 1, scope: 1, key: 1 }, { unique: true });

export default mongoose.model("Progress", progressSchema);
