import mongoose from "mongoose";

const scheduleSchema = new mongoose.Schema(
  {
    dueDate: Date,
    intervalDays: Number,
    completed: { type: Boolean, default: false },
    completedAt: Date
  },
  { _id: false }
);

const revisionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
    subject: String,
    topic: String,
    wrongCount: { type: Number, default: 1 },
    schedule: [scheduleSchema],
    status: { type: String, enum: ["pending", "completed"], default: "pending" }
  },
  { timestamps: true }
);

revisionSchema.index({ student: 1, question: 1 }, { unique: true });

export default mongoose.model("Revision", revisionSchema);
