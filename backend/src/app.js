import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import revisionRoutes from "./routes/revisionRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import questionBankRoutes from "./routes/questionBankRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import bookmarkRoutes from "./routes/bookmarkRoutes.js";
import readinessRoutes from "./routes/readinessRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import instituteRoutes from "./routes/instituteRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import gamificationRoutes from "./routes/gamificationRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use(morgan("dev"));

app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    app: "SkillForge AI",
    brand: "SkillForge AI by GhostCode Dynamics",
    tagline: "Build Skills. Crack Interviews. Get Hired."
  })
);
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/question-bank", questionBankRoutes);
app.use("/api/questions", questionBankRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/readiness", readinessRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/institute", instituteRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/gamification", gamificationRoutes);
app.use("/api", notificationRoutes);
app.use("/api", catalogRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/revisions", revisionRoutes);
app.use("/api/revision", revisionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
