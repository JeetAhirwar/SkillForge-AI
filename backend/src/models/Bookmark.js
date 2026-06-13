import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    note: String
  },
  { timestamps: true }
);

bookmarkSchema.index({ student: 1, question: 1 }, { unique: true });

export default mongoose.model("Bookmark", bookmarkSchema);
