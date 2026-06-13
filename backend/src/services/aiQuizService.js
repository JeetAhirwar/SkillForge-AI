import crypto from "crypto";

const optionSets = [
  ["Identify the core concept", "Ignore the requirement", "Disable validation", "Store secrets in frontend"],
  ["Scalability", "Manual repetition", "Guessing", "Untracked access"],
  ["Authentication", "Plain text passwords", "Unrestricted access", "No monitoring"],
  ["Structured revision", "Random deletion", "Skipping explanations", "Duplicate storage"]
];

const tokenize = (text) =>
  String(text || "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 4)
    .slice(0, 40);

const uniqueTags = (topic, text) => {
  const words = tokenize(`${topic} ${text}`);
  return [...new Set([topic, ...words.slice(0, 4)])].filter(Boolean);
};

const mockQuestionText = ({ text, topic, index }) => {
  const words = tokenize(text);
  const keyword = words[index % Math.max(words.length, 1)] || topic || "the topic";
  return `Which statement best explains ${keyword} in ${topic || "this module"}?`;
};

export const generateQuestionsFromText = async ({
  text,
  subject,
  courseCode,
  topic,
  moduleName,
  difficulty = "Intermediate",
  count = 5
}) => {
  // Future OpenAI integration:
  // - Read OPENAI_API_KEY only on the backend from process.env.
  // - Build a prompt here with subject/course/topic, Bloom level, and strict JSON schema.
  // - Send the prompt to the model and parse the JSON response.
  const safeCount = Math.min(Math.max(Number(count) || 5, 1), 20);
  const seed = crypto.createHash("sha1").update(`${text}|${topic}|${safeCount}`).digest("hex");

  const questions = Array.from({ length: safeCount }).map((_, index) => {
    const options = optionSets[index % optionSets.length];
    return {
      tempId: `mock-${seed.slice(0, 8)}-${index + 1}`,
      subject,
      courseCode,
      topic: topic || moduleName || "General",
      moduleName: moduleName || topic || "General",
      difficulty,
      questionText: mockQuestionText({ text, topic: topic || moduleName, index }),
      options,
      correctOption: 0,
      correctAnswer: options[0],
      explanation: `Mock explanation: ${options[0]} is the best answer based on the supplied notes for ${topic || moduleName || "this topic"}.`,
      tags: uniqueTags(topic || moduleName, text),
      source: "ai"
    };
  });

  return formatGeneratedQuestions(questions);
};

export const generateQuestionsFromPdf = async (payload) => {
  // Future PDF integration:
  // - Accept uploaded PDF on the backend.
  // - Extract text with a server-side PDF parser.
  // - Pass extracted text into generateQuestionsFromText().
  return generateQuestionsFromText({
    ...payload,
    text: payload.text || `Mock extracted PDF notes from ${payload.fileName || "uploaded PDF"}`
  });
};

export const validateGeneratedQuestions = (questions = []) =>
  questions.map((question) => {
    const errors = [];
    if (!question.subject) errors.push("subject is required");
    if (!question.topic) errors.push("topic is required");
    if (!question.questionText) errors.push("question text is required");
    if (!Array.isArray(question.options) || question.options.length < 2) errors.push("at least two options are required");
    if (!Number.isInteger(question.correctOption) || question.correctOption < 0 || question.correctOption >= question.options.length) {
      errors.push("correct option must match one option");
    }
    if (!question.explanation) errors.push("explanation is required");
    return { ...question, valid: errors.length === 0, errors };
  });

export const formatGeneratedQuestions = (questions = []) =>
  validateGeneratedQuestions(
    questions.map((question) => {
      const options = Array.isArray(question.options)
        ? question.options.map((option) => String(option).trim()).filter(Boolean)
        : String(question.options || "").split("|").map((option) => option.trim()).filter(Boolean);
      const correctOption = Number.isInteger(question.correctOption)
        ? question.correctOption
        : options.findIndex((option) => option === question.correctAnswer);

      return {
        ...question,
        questionText: String(question.questionText || question.question || "").trim(),
        options,
        correctOption,
        correctAnswer: options[correctOption],
        explanation: String(question.explanation || "").trim(),
        tags: Array.isArray(question.tags) ? question.tags : String(question.tags || "").split("|").map((tag) => tag.trim()).filter(Boolean)
      };
    })
  );
