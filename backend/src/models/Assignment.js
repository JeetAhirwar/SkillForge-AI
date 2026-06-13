import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    institute: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    dueDate: Date,
    timerMinutes: Number,
    passingScore: { type: Number, default: 60 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

assignmentSchema.index({ batch: 1, quiz: 1 }, { unique: true });

export default mongoose.model("Assignment", assignmentSchema);
