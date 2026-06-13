import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    topLevelCategory: String,
    subject: { type: String, required: true },
    subjectArea: String,
    courseCode: String,
    courseTitle: String,
    module: String,
    moduleName: String,
    topics: [String],
    difficulty: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
    durationMinutes: { type: Number, default: 15 },
    isCaseStudy: { type: Boolean, default: false },
    caseStudyTitle: String,
    caseStudyText: String,
    caseStudyCount: { type: Number, default: 0 },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    assignedBatches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Batch" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isPublished: { type: Boolean, default: true },
    certificateEligibleScore: { type: Number, default: 80 }
  },
  { timestamps: true }
);

export default mongoose.model("Quiz", quizSchema);
