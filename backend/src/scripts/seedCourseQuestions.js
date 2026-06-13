import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Question from "../models/Question.js";
import Quiz from "../models/Quiz.js";

dotenv.config();

const COURSE_CONFIGS = {
  CSIT802: {
    courseCode: "CSIT802",
    topLevelCategory: "Cyber Security",
    courseTitle: "Cloud Infrastructure and Services",
    subjectArea: "Cloud Computing",
    bankDir: path.resolve(process.cwd(), "..", "question-bank", "cyber-security", "csit802"),
    modules: [
      { file: "cloud-computing-fundamentals.json", title: "CSIT802 - Cloud Computing Fundamentals", topic: "Cloud Computing Fundamentals", module: "Module 1", moduleName: "Cloud Computing Fundamentals", durationMinutes: 25 },
      { file: "cloud-application.json", title: "CSIT802 - Cloud Application", topic: "Cloud Application", module: "Module 2", moduleName: "Cloud Application", durationMinutes: 25 },
      { file: "cloud-services-management.json", title: "CSIT802 - Cloud Services Management", topic: "Cloud Services Management", module: "Module 3", moduleName: "Cloud Services Management", durationMinutes: 25 },
      { file: "case-study-application-development.json", title: "CSIT802 - Case Study: Application Development", topic: "Case Study: Application Development", module: "Module 4", moduleName: "Case Study: Application Development", durationMinutes: 25 },
      { file: "cloud-security-and-migration-to-cloud.json", title: "CSIT802 - Cloud Security and Migration to Cloud", topic: "Cloud Security and Migration to Cloud", module: "Module 5", moduleName: "Cloud Security and Migration to Cloud", durationMinutes: 25 },
      { file: "course-assignment-case-study-based.json", title: "CSIT802 - Course Assignment Case Study Based", topic: "Course Assignment Case Study Based", module: "Module 6", moduleName: "Course Assignment Case Study Based", durationMinutes: 15 }
    ]
  },
  CSIT803: {
    courseCode: "CSIT803",
    topLevelCategory: "Cyber Security",
    courseTitle: "Unix/Linux Programming",
    subjectArea: "Unix/Linux",
    bankDir: path.resolve(process.cwd(), "..", "question-bank", "cyber-security", "csit803"),
    modules: []
  }
};

const SKIPPED_FILES = new Set(["topic-index.json", "cybersecurity.json"]);

const getArg = (name) => {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : null;
};

const answerIndexFromKey = (answerKey) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(String(answerKey || "").trim().charAt(0).toUpperCase());

const normalizeRecords = (parsed) => {
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed.questions)) return parsed.questions;
  return [];
};

const readJsonIfExists = async (filePath, fallback) => {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
};

const getCourseConfig = async (courseCode) => {
  const config = COURSE_CONFIGS[courseCode];
  if (!config) throw new Error(`Unsupported courseCode: ${courseCode}`);

  const topicIndex = await readJsonIfExists(path.join(config.bankDir, "topic-index.json"), {});
  const modules = Array.isArray(topicIndex.modules) && topicIndex.modules.length ? topicIndex.modules : config.modules;

  return {
    ...config,
    courseTitle: topicIndex.courseTitle || config.courseTitle,
    topLevelCategory: topicIndex.topLevelCategory || config.topLevelCategory,
    subjectArea: topicIndex.subjectArea || config.subjectArea,
    modules
  };
};

const getCaseStudyMeta = (parsed, moduleMeta) => {
  const caseStudyText = parsed?.caseStudyText || parsed?.caseStudy || "";
  const caseStudyTitle = parsed?.caseStudyTitle || "";
  const isCaseStudy = Boolean(caseStudyText) || /case study/i.test(`${moduleMeta.title} ${moduleMeta.topic}`);
  return {
    isCaseStudy,
    caseStudyTitle,
    caseStudyText,
    caseStudyCount: caseStudyText ? 1 : 0
  };
};

const resolveCorrectOption = (raw) => {
  const options = raw.options || [];
  const exactMatch = options.findIndex((option) => option === raw.correctAnswer);
  if (exactMatch >= 0) return exactMatch;

  const answerText = String(raw.correctAnswer || "").replace(/^[A-Z]\.\s*/i, "").trim();
  const textMatch = options.findIndex((option) => option.replace(/^[A-Z]\.\s*/i, "").trim() === answerText);
  if (textMatch >= 0) return textMatch;

  return answerIndexFromKey(raw.answerKey || raw.correctAnswer);
};

const toQuestionDocument = ({ raw, categoryId, quizId, course, moduleMeta, caseStudyMeta }) => {
  const options = raw.options || [];
  const correctOption = resolveCorrectOption(raw);

  if (!raw.id) throw new Error(`Missing question id in ${moduleMeta.file}`);
  if (!raw.question && !raw.questionText) throw new Error(`Missing question text for ${raw.id}`);
  if (correctOption < 0 || correctOption >= options.length) {
    throw new Error(`Unclear answer key for ${raw.id}: ${raw.answerKey || raw.correctAnswer}`);
  }

  return {
    quiz: quizId,
    bankId: raw.id,
    importedId: raw.id,
    type: caseStudyMeta.caseStudyText ? "case-study" : raw.type || "mcq",
    topLevelCategory: course.topLevelCategory,
    courseCode: course.courseCode,
    courseTitle: course.courseTitle,
    subjectArea: course.subjectArea,
    module: raw.module || moduleMeta.module,
    moduleName: moduleMeta.moduleName || moduleMeta.topic,
    batchNumber: raw.batchNumber,
    category: categoryId,
    subject: raw.subject || course.subjectArea,
    topic: moduleMeta.topic || raw.topic,
    difficulty: raw.difficulty || moduleMeta.difficulty || "Intermediate",
    questionText: raw.question || raw.questionText,
    options,
    correctOption,
    explanation: raw.explanation || "",
    tags: raw.tags?.length ? raw.tags : [moduleMeta.topic || moduleMeta.moduleName].filter(Boolean),
    marks: raw.marks,
    caseStudyTitle: raw.caseStudyTitle || caseStudyMeta.caseStudyTitle,
    caseStudyText: raw.caseStudyText || caseStudyMeta.caseStudyText,
    source: "json",
    duplicateHash: `${course.courseCode}:${raw.id}`
  };
};

const seedCourseQuestions = async (courseCode) => {
  const course = await getCourseConfig(courseCode);
  const summary = {
    courseCode: course.courseCode,
    createdQuizzes: 0,
    updatedQuizzes: 0,
    importedQuestions: 0,
    skippedDuplicateQuestions: 0,
    filesProcessed: [],
    filesSkipped: [],
    errors: []
  };

  await connectDB();

  const category = await Category.findOneAndUpdate(
    { name: course.topLevelCategory },
    { name: course.topLevelCategory, description: `${course.topLevelCategory} course catalog`, color: "#2563eb", isActive: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const files = await fs.readdir(course.bankDir);
  const moduleByFile = new Map(course.modules.map((moduleMeta) => [moduleMeta.file, moduleMeta]));

  for (const file of files.filter((item) => item.endsWith(".json")).sort()) {
    const masterFile = `${course.courseCode.toLowerCase()}-master.json`;
    const moduleMeta = moduleByFile.get(file);
    if (SKIPPED_FILES.has(file) || file === masterFile || !moduleMeta) {
      summary.filesSkipped.push(file);
      continue;
    }

    try {
      const parsed = JSON.parse(await fs.readFile(path.join(course.bankDir, file), "utf8"));
      const records = normalizeRecords(parsed);
      const caseStudyMeta = getCaseStudyMeta(parsed, moduleMeta);

      const existingQuiz = await Quiz.findOne({ courseCode: course.courseCode, module: moduleMeta.module });
      const quiz = await Quiz.findOneAndUpdate(
        { courseCode: course.courseCode, module: moduleMeta.module },
        {
          title: moduleMeta.title || `${course.courseCode} - ${moduleMeta.moduleName || moduleMeta.topic}`,
          description: `${moduleMeta.module || moduleMeta.moduleName} quiz generated from ${file}`,
          category: category._id,
          topLevelCategory: course.topLevelCategory,
          subject: course.subjectArea,
          subjectArea: course.subjectArea,
          courseCode: course.courseCode,
          courseTitle: course.courseTitle,
          module: moduleMeta.module,
          moduleName: moduleMeta.moduleName || moduleMeta.topic,
          topics: [moduleMeta.topic || moduleMeta.moduleName].filter(Boolean),
          difficulty: moduleMeta.difficulty || "Intermediate",
          durationMinutes: moduleMeta.durationMinutes || 20,
          isCaseStudy: caseStudyMeta.isCaseStudy,
          caseStudyTitle: caseStudyMeta.caseStudyTitle,
          caseStudyText: caseStudyMeta.caseStudyText,
          caseStudyCount: caseStudyMeta.caseStudyCount,
          isPublished: true
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      if (existingQuiz) summary.updatedQuizzes += 1;
      else summary.createdQuizzes += 1;

      const questionIds = [];
      for (const raw of records) {
        const doc = toQuestionDocument({ raw, categoryId: category._id, quizId: quiz._id, course, moduleMeta, caseStudyMeta });
        const existingQuestion = await Question.findOne({
          $or: [
            { importedId: raw.id },
            { courseCode: course.courseCode, topic: doc.topic, questionText: doc.questionText }
          ]
        });

        if (existingQuestion) {
          Object.assign(existingQuestion, doc);
          await existingQuestion.save();
          questionIds.push(existingQuestion._id);
          summary.skippedDuplicateQuestions += 1;
          continue;
        }

        const created = await Question.create(doc);
        questionIds.push(created._id);
        summary.importedQuestions += 1;
      }

      quiz.questions = questionIds;
      await quiz.save();
      summary.filesProcessed.push(file);
    } catch (error) {
      summary.errors.push({ file, message: error.message });
    }
  }

  console.log(`${course.courseCode} seed summary`);
  console.log(JSON.stringify(summary, null, 2));
  await mongoose.disconnect();

  if (summary.errors.length) process.exit(1);
};

const courseCode = String(getArg("courseCode") || process.env.COURSE_CODE || "CSIT803").toUpperCase();

seedCourseQuestions(courseCode).catch(async (error) => {
  console.error("Course seed failed", error);
  await mongoose.disconnect();
  process.exit(1);
});
