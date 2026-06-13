import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
    bankId: { type: String, unique: true, sparse: true },
    importedId: { type: String, unique: true, sparse: true },
    type: { type: String, enum: ["mcq", "case-study"], default: "mcq" },
    topLevelCategory: String,
    courseCode: String,
    courseTitle: String,
    subjectArea: String,
    module: String,
    moduleName: String,
    batchNumber: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOption: { type: Number, required: true, min: 0, max: 5 },
    explanation: { type: String, required: true },
    tags: [String],
    marks: Number,
    caseStudyTitle: String,
    caseStudyText: String,
    duplicateHash: { type: String, unique: true, sparse: true },
    source: { type: String, enum: ["manual", "json", "csv", "ai", "seed"], default: "manual" },
    isArchived: { type: Boolean, default: false },
    vivaQuestions: [String],
    interviewQuestions: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

questionSchema.index({ subject: 1, topic: 1, difficulty: 1 });
questionSchema.index({ courseCode: 1, topic: 1 });
questionSchema.index({ questionText: "text", explanation: "text", tags: "text" });

export default mongoose.model("Question", questionSchema);
