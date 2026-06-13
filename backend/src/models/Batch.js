import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    institute: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: String,
    courseCode: String,
    courseTitle: String,
    teachers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    assignedQuizzes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Quiz" }]
  },
  { timestamps: true }
);

export default mongoose.model("Batch", batchSchema);
