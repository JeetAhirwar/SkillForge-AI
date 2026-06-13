import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["student", "teacher", "admin", "institute"],
      default: "student"
    },
    avatar: String,
    institute: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
    isApproved: { type: Boolean, default: function () { return this.role !== "teacher"; } },
    isActive: { type: Boolean, default: true },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastPracticeDate: Date,
    projectCompletion: { type: Number, default: 0 }
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
