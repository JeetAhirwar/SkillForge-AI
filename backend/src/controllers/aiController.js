import { asyncHandler } from "../utils/asyncHandler.js";

export const generateMcqs = asyncHandler(async (req, res) => {
  const source = req.body.text || req.body.fileName || "uploaded notes";
  res.json({
    provider: "mock",
    message: "AI integration placeholder. Replace this service with OpenAI API logic later.",
    questions: [
      {
        questionText: `What is the key idea from ${String(source).slice(0, 32)}?`,
        options: ["Authentication", "Revision scheduling", "Random guessing", "Untracked practice"],
        correctOption: 1,
        explanation: "The platform converts missed concepts into scheduled revision work."
      },
      {
        questionText: "Which field should every generated MCQ include?",
        options: ["Explanation", "Advertisement", "Password", "Payment secret"],
        correctOption: 0,
        explanation: "Explanations make generated questions useful for learning."
      }
    ]
  });
});
