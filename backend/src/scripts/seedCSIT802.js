import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Question from "../models/Question.js";
import Quiz from "../models/Quiz.js";

dotenv.config();

const COURSE_CODE = "CSIT802";
const SUBJECT = "Cloud Computing";
const TOP_LEVEL_CATEGORY = "Cyber Security";
const COURSE_TITLE = "Cloud Infrastructure and Services";
const SUBJECT_AREA = "Cloud Computing";
const BANK_DIR = path.resolve(process.cwd(), "..", "question-bank", "cloud-computing", "csit802");
const SKIPPED_FILES = new Set(["csit802-master.json", "topic-index.json", "cybersecurity.json"]);

const moduleMap = {
  "cloud-computing-fundamentals.json": {
    title: "CSIT802 - Cloud Computing Fundamentals",
    topic: "Cloud Computing Fundamentals",
    module: "Module 1",
    moduleName: "Cloud Computing Fundamentals",
    durationMinutes: 25
  },
  "cloud-application.json": {
    title: "CSIT802 - Cloud Application",
    topic: "Cloud Application",
    module: "Module 2",
    moduleName: "Cloud Application",
    durationMinutes: 25
  },
  "cloud-services-management.json": {
    title: "CSIT802 - Cloud Services Management",
    topic: "Cloud Services Management",
    module: "Module 3",
    moduleName: "Cloud Services Management",
    durationMinutes: 25
  },
  "case-study-application-development.json": {
    title: "CSIT802 - Case Study: Application Development",
    topic: "Case Study: Application Development",
    module: "Module 4",
    moduleName: "Case Study: Application Development",
    durationMinutes: 25
  },
  "cloud-security-and-migration-to-cloud.json": {
    title: "CSIT802 - Cloud Security and Migration to Cloud",
    topic: "Cloud Security and Migration to Cloud",
    module: "Module 5",
    moduleName: "Cloud Security and Migration to Cloud",
    durationMinutes: 25
  },
  "course-assignment-case-study-based.json": {
    title: "CSIT802 - Course Assignment Case Study Based",
    topic: "Course Assignment Case Study Based",
    module: "Module 6",
    moduleName: "Course Assignment Case Study Based",
    durationMinutes: 15
  }
};

const answerIndexFromKey = (answerKey) => "ABCD".indexOf(String(answerKey || "").trim().toUpperCase());

const normalizeRecords = (parsed) => (Array.isArray(parsed) ? parsed : parsed.questions || []);

const getCaseStudyMeta = (parsed, fileMeta) => {
  const caseStudyText = parsed?.caseStudyText || parsed?.caseStudy || "";
  const caseStudyTitle = parsed?.caseStudyTitle || "";
  const isCaseStudy = Boolean(caseStudyText) || /case study/i.test(fileMeta.topic);
  return {
    isCaseStudy,
    caseStudyTitle,
    caseStudyText,
    caseStudyCount: caseStudyText ? 1 : 0
  };
};

const toQuestionDocument = ({ raw, categoryId, quizId, fileMeta, caseStudyMeta }) => {
  const options = raw.options || [];
  const correctOptionFromAnswer = options.findIndex((option) => option === raw.correctAnswer);
  const correctOption = correctOptionFromAnswer >= 0 ? correctOptionFromAnswer : answerIndexFromKey(raw.answerKey);

  if (correctOption < 0 || correctOption >= options.length) {
    throw new Error(`Unclear answer key for ${raw.id}: ${raw.answerKey || raw.correctAnswer}`);
  }

  return {
    quiz: quizId,
    bankId: raw.id,
    importedId: raw.id,
    type: caseStudyMeta.caseStudyText ? "case-study" : raw.type || "mcq",
    topLevelCategory: TOP_LEVEL_CATEGORY,
    courseCode: COURSE_CODE,
    courseTitle: COURSE_TITLE,
    subjectArea: SUBJECT_AREA,
    module: raw.module || fileMeta.module,
    moduleName: fileMeta.moduleName,
    batchNumber: raw.batchNumber,
    category: categoryId,
    subject: SUBJECT,
    topic: fileMeta.topic,
    difficulty: raw.difficulty || "Intermediate",
    questionText: raw.question,
    options,
    correctOption,
    explanation: raw.explanation || "",
    tags: raw.tags || [fileMeta.topic],
    marks: raw.marks,
    caseStudyTitle: raw.caseStudyTitle || caseStudyMeta.caseStudyTitle,
    caseStudyText: raw.caseStudyText || caseStudyMeta.caseStudyText,
    source: "json",
    duplicateHash: `${COURSE_CODE}:${raw.id}`
  };
};

const run = async () => {
  const summary = {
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
    { name: SUBJECT },
    { name: SUBJECT, description: "Cloud Computing practice bank", color: "#2563eb", isActive: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const files = await fs.readdir(BANK_DIR);
  for (const file of files.filter((item) => item.endsWith(".json")).sort()) {
    const fileMeta = moduleMap[file];
    if (!fileMeta || SKIPPED_FILES.has(file)) {
      summary.filesSkipped.push(file);
      continue;
    }

    try {
      const parsed = JSON.parse(await fs.readFile(path.join(BANK_DIR, file), "utf8"));
      const records = normalizeRecords(parsed);
      const caseStudyMeta = getCaseStudyMeta(parsed, fileMeta);

      const existingQuiz = await Quiz.findOne({ courseCode: COURSE_CODE, module: fileMeta.module });
      const quiz = await Quiz.findOneAndUpdate(
        { courseCode: COURSE_CODE, module: fileMeta.module },
        {
          title: fileMeta.title,
          description: `${fileMeta.module} quiz generated from ${file}`,
          category: category._id,
          topLevelCategory: TOP_LEVEL_CATEGORY,
          subject: SUBJECT,
          subjectArea: SUBJECT_AREA,
          courseCode: COURSE_CODE,
          courseTitle: COURSE_TITLE,
          module: fileMeta.module,
          moduleName: fileMeta.moduleName,
          topics: [fileMeta.topic],
          difficulty: "Intermediate",
          durationMinutes: fileMeta.durationMinutes,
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
        const doc = toQuestionDocument({ raw, categoryId: category._id, quizId: quiz._id, fileMeta, caseStudyMeta });
        const existingQuestion = await Question.findOne({
          $or: [
            { importedId: raw.id },
            { courseCode: COURSE_CODE, topic: doc.topic, questionText: doc.questionText }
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

  console.log("CSIT802 seed summary");
  console.log(JSON.stringify(summary, null, 2));
  await mongoose.disconnect();

  if (summary.errors.length) process.exit(1);
};

run().catch(async (error) => {
  console.error("CSIT802 seed failed", error);
  await mongoose.disconnect();
  process.exit(1);
});
