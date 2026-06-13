import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import Question from "../models/Question.js";
import { parseCsv, toCsv } from "../utils/csv.js";
import { slugify, subjectDirectoryName, subjectFileName } from "../utils/slug.js";

const repositoryRoot = path.resolve(process.cwd(), "..", "question-bank");
const difficulties = ["Beginner", "Intermediate", "Advanced"];

export const makeQuestionHash = ({ subject, topic, question, questionText }) =>
  crypto
    .createHash("sha256")
    .update(`${slugify(subject)}|${slugify(topic)}|${String(question || questionText).trim().toLowerCase()}`)
    .digest("hex");

export const makeBankId = (subject) =>
  `${subjectFileName(subject).toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

export const normalizeQuestionInput = (input, fallbackSubject) => {
  const subject = input.subject || fallbackSubject;
  const questionText = input.questionText || input.question;
  const options = Array.isArray(input.options)
    ? input.options.map((item) => String(item).trim()).filter(Boolean)
    : String(input.options || "").split("|").map((item) => item.trim()).filter(Boolean);
  const correctAnswer = input.correctAnswer || options[Number(input.correctOption)];
  const correctOption = Number.isInteger(input.correctOption)
    ? input.correctOption
    : options.findIndex((option) => option === correctAnswer);

  return {
    subject: String(subject || "").trim(),
    topic: String(input.topic || input.category || "General").trim(),
    difficulty: difficulties.includes(input.difficulty) ? input.difficulty : "Beginner",
    questionText: String(questionText || "").trim(),
    options,
    correctOption,
    explanation: String(input.explanation || "").trim(),
    tags: Array.isArray(input.tags) ? input.tags : String(input.tags || "").split("|").map((tag) => tag.trim()).filter(Boolean),
    source: input.source || "manual"
  };
};

export const validateQuestionInput = (question) => {
  const errors = [];
  if (!question.subject) errors.push("subject is required");
  if (!question.topic) errors.push("topic is required");
  if (!question.questionText) errors.push("question is required");
  if (question.options.length < 2) errors.push("at least two options are required");
  if (question.correctOption < 0 || question.correctOption >= question.options.length) errors.push("correctAnswer must match one option");
  if (!question.explanation) errors.push("explanation is required");
  return errors;
};

export const bankPayload = (question) => ({
  id: question.bankId,
  subject: question.subject,
  topic: question.topic,
  difficulty: question.difficulty,
  question: question.questionText,
  options: question.options,
  correctAnswer: question.options[question.correctOption],
  explanation: question.explanation,
  tags: question.tags || []
});

const fileBankPayload = (question) => ({
  id: question.id,
  courseCode: question.courseCode,
  subject: question.subject,
  semester: question.semester,
  module: question.module,
  batchNumber: question.batchNumber,
  topic: question.topic,
  difficulty: question.difficulty,
  question: question.question,
  options: question.options || [],
  answerKey: question.answerKey,
  correctAnswer: question.correctAnswer,
  explanation: question.explanation || "",
  tags: question.tags || [],
  marks: question.marks,
  source: "file-bank"
});

const readJsonArray = async (filePath) => {
  try {
    const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));
    const records = Array.isArray(parsed) ? parsed : parsed.questions || [];
    return records.filter((item) => item && typeof item === "object");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};

const readCourseFileQuestions = async (courseDirectory, courseSlug) => {
  const topicIndexPath = path.join(courseDirectory, "topic-index.json");
  try {
    const topicIndex = JSON.parse(await fs.readFile(topicIndexPath, "utf8"));
    if (Array.isArray(topicIndex.modules) && topicIndex.modules.length) {
      const records = [];
      for (const module of topicIndex.modules) {
        if (!module.file) continue;
        records.push(...(await readJsonArray(path.join(courseDirectory, module.file))));
      }
      return records;
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  return readJsonArray(path.join(courseDirectory, `${courseSlug}-master.json`));
};

const matchesText = (value, query) =>
  !query || String(value || "").toLowerCase().includes(String(query).toLowerCase());

export const listFileBankQuestions = async (query = {}) => {
  const cyberSecurityRoot = path.join(repositoryRoot, "cyber-security");
  let courseDirs = [];
  try {
    courseDirs = await fs.readdir(cyberSecurityRoot, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const records = [];
  for (const entry of courseDirs.filter((item) => item.isDirectory())) {
    const courseCode = entry.name.toUpperCase();
    if (query.courseCode && courseCode !== String(query.courseCode).toUpperCase()) continue;
    const courseDirectory = path.join(cyberSecurityRoot, entry.name);
    records.push(...(await readCourseFileQuestions(courseDirectory, entry.name)).map(fileBankPayload));
  }

  return records.filter((question) => {
    const tags = question.tags.join(" ");
    return (
      matchesText(question.subject, query.subject) &&
      matchesText(question.topic, query.topic) &&
      matchesText(question.courseCode, query.courseCode) &&
      (!query.difficulty || question.difficulty === query.difficulty) &&
      (!query.search ||
        [question.id, question.question, question.correctAnswer, question.explanation, tags].some((value) =>
          matchesText(value, query.search)
        )) &&
      (!query.tags || String(query.tags).split(",").every((tag) => matchesText(tags, tag.trim())))
    );
  });
};

export const syncSubjectRepository = async (subject) => {
  const fileBase = subjectFileName(subject);
  const directory = path.join(repositoryRoot, subjectDirectoryName(subject));
  await fs.mkdir(directory, { recursive: true });
  const questions = await Question.find({ subject: new RegExp(`^${subject}$`, "i"), isArchived: false }).sort({ topic: 1, createdAt: 1 });
  await fs.writeFile(path.join(directory, `${fileBase}.json`), `${JSON.stringify(questions.map(bankPayload), null, 2)}\n`);
};

export const importQuestions = async ({ questions, csv, subject, createdBy }) => {
  const rawQuestions = csv ? parseCsv(csv) : questions;
  const imported = [];
  const skipped = [];

  for (const raw of rawQuestions || []) {
    const normalized = normalizeQuestionInput(raw, subject);
    const errors = validateQuestionInput(normalized);
    if (errors.length) {
      skipped.push({ question: raw.question || raw.questionText || "", reason: errors.join("; ") });
      continue;
    }

    const duplicateHash = makeQuestionHash(normalized);
    const existing = await Question.findOne({ duplicateHash });
    if (existing) {
      skipped.push({ question: normalized.questionText, reason: "duplicate" });
      continue;
    }

    imported.push(await Question.create({ ...normalized, duplicateHash, bankId: makeBankId(normalized.subject), createdBy }));
  }

  await Promise.all([...new Set(imported.map((item) => item.subject))].map(syncSubjectRepository));
  return { imported, skipped };
};

export const exportQuestions = async ({ subject, format }) => {
  const filter = { isArchived: false };
  if (subject) filter.subject = new RegExp(subject, "i");
  const questions = await Question.find(filter).sort({ subject: 1, topic: 1 });
  const records = questions.map(bankPayload);
  return format === "csv" ? toCsv(records) : records;
};
