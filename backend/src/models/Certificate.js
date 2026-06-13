import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    attempt: { type: mongoose.Schema.Types.ObjectId, ref: "Attempt", required: true },
    score: Number,
    certificateId: { type: String, unique: true },
    issuedAt: { type: Date, default: Date.now },
    downloadUrl: String
  },
  { timestamps: true }
);

export default mongoose.model("Certificate", certificateSchema);
