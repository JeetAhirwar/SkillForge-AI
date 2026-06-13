import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Badge from "../models/Badge.js";
import { makeQuestionHash, syncSubjectRepository } from "../services/questionBankService.js";
import { subjectFileName } from "../utils/slug.js";

dotenv.config();

const categories = ["Cyber Security", "Networking", "Linux", "Python", "SQL/MySQL", "MERN Stack", "Aptitude", "Interview Preparation"];

const run = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Category.deleteMany(), Quiz.deleteMany(), Question.deleteMany(), Badge.deleteMany()]);

  const [admin, teacher, student, institute] = await User.create([
    { name: "SkillForge Admin", email: "admin@skillforge.ai", password: "password123", role: "admin" },
    { name: "SkillForge Trainer", email: "teacher@skillforge.ai", password: "password123", role: "teacher", isApproved: true },
    { name: "SkillForge Student", email: "student@skillforge.ai", password: "password123", role: "student" },
    { name: "SkillForge Institute", email: "institute@skillforge.ai", password: "password123", role: "institute" }
  ]);

  const createdCategories = await Category.insertMany(categories.map((name) => ({ name, description: `${name} practice bank` })));
  const cyber = createdCategories.find((c) => c.name === "Cyber Security");
  const mern = createdCategories.find((c) => c.name === "MERN Stack");
  const networking = createdCategories.find((c) => c.name === "Networking");
  const linux = createdCategories.find((c) => c.name === "Linux");
  const python = createdCategories.find((c) => c.name === "Python");
  const mysql = createdCategories.find((c) => c.name === "SQL/MySQL");
  const aptitude = createdCategories.find((c) => c.name === "Aptitude");
  const interview = createdCategories.find((c) => c.name === "Interview Preparation");

  for (const item of [
    {
      title: "Cyber Security Fundamentals",
      category: cyber._id,
      subject: "Cyber Security",
      topics: ["CIA Triad", "Phishing"],
      difficulty: "Beginner",
      questions: [
        ["What does the C in CIA triad mean?", ["Control", "Confidentiality", "Cache", "Credential"], 1, "CIA means Confidentiality, Integrity, and Availability.", "CIA Triad"],
        ["Which attack commonly tricks users through fake messages?", ["SQL Injection", "Phishing", "Brute force", "Port scan"], 1, "Phishing uses deceptive communication to steal information.", "Phishing"]
      ]
    },
    {
      title: "React and Node Placement Drill",
      category: mern._id,
      subject: "MERN Stack",
      topics: ["React", "Express"],
      difficulty: "Intermediate",
      questions: [
        ["Which hook manages local component state?", ["useState", "useRouter", "useModel", "useServer"], 0, "useState stores and updates component state.", "React"],
        ["Which middleware parses JSON in Express?", ["express.static", "express.json", "helmet", "cors"], 1, "express.json parses JSON request bodies.", "Express"]
      ]
    },
    {
      title: "Networking Basics",
      category: networking._id,
      subject: "Networking",
      topics: ["OSI Model", "IP Addressing"],
      difficulty: "Beginner",
      questions: [
        ["Which OSI layer handles routing?", ["Application", "Network", "Session", "Physical"], 1, "The network layer handles logical addressing and routing.", "OSI Model"],
        ["IPv4 addresses are commonly represented in which format?", ["Hex only", "Dotted decimal", "Binary text only", "Base64"], 1, "IPv4 addresses are typically written as dotted-decimal octets.", "IP Addressing"]
      ]
    },
    {
      title: "Linux Command Essentials",
      category: linux._id,
      subject: "Linux",
      topics: ["Files", "Permissions"],
      difficulty: "Beginner",
      questions: [
        ["Which command lists directory contents?", ["pwd", "ls", "cd", "mkdir"], 1, "The ls command lists files and directories.", "Files"],
        ["Which command changes file permissions?", ["chmod", "chown", "grep", "tail"], 0, "chmod modifies permission bits on files and directories.", "Permissions"]
      ]
    },
    {
      title: "Python Foundation Drill",
      category: python._id,
      subject: "Python",
      topics: ["Lists", "Functions"],
      difficulty: "Beginner",
      questions: [
        ["Which symbol starts a list literal in Python?", ["{", "[", "(", "<"], 1, "Python list literals use square brackets.", "Lists"],
        ["Which keyword defines a function in Python?", ["func", "def", "function", "lambdaOnly"], 1, "The def keyword defines named functions.", "Functions"]
      ]
    },
    {
      title: "SQL/MySQL Query Practice",
      category: mysql._id,
      subject: "SQL/MySQL",
      topics: ["SELECT", "JOIN"],
      difficulty: "Beginner",
      questions: [
        ["Which SQL statement reads rows from a table?", ["SELECT", "PUSH", "MAKE", "PRINT"], 0, "SELECT retrieves rows from one or more tables.", "SELECT"],
        ["Which clause combines rows from related tables?", ["JOIN", "SORT", "LIMIT", "WHEREONLY"], 0, "JOIN combines rows using related columns.", "JOIN"]
      ]
    },
    {
      title: "Aptitude Quick Check",
      category: aptitude._id,
      subject: "Aptitude",
      topics: ["Percentages", "Ratios"],
      difficulty: "Beginner",
      questions: [
        ["What is 20% of 150?", ["20", "25", "30", "35"], 2, "20% of 150 is 0.2 x 150 = 30.", "Percentages"],
        ["If a:b is 2:3 and b is 15, what is a?", ["5", "10", "12", "18"], 1, "Each ratio unit is 5, so a is 2 x 5 = 10.", "Ratios"]
      ]
    },
    {
      title: "Interview Preparation Basics",
      category: interview._id,
      subject: "Interview Preparation",
      topics: ["HR", "Technical Communication"],
      difficulty: "Beginner",
      questions: [
        ["Which response best fits 'Tell me about yourself'?", ["A memorized life story", "A concise role-relevant summary", "Only hobbies", "A salary demand"], 1, "A strong answer is concise and relevant to the role.", "HR"],
        ["What should a technical answer include?", ["Only buzzwords", "Problem, approach, tradeoff", "No examples", "Unrelated theory"], 1, "Interviewers look for reasoning, approach, and tradeoffs.", "Technical Communication"]
      ]
    }
  ]) {
    const quiz = await Quiz.create({ ...item, questions: [], createdBy: teacher._id });
    const questions = await Question.insertMany(
      item.questions.map(([questionText, options, correctOption, explanation, topic], index) => ({
        quiz: quiz._id,
        bankId: `${subjectFileName(item.subject).toUpperCase()}-${String(index + 1).padStart(6, "0")}`,
        category: item.category,
        subject: item.subject,
        topic,
        difficulty: item.difficulty,
        questionText,
        options,
        correctOption,
        explanation,
        tags: [topic, item.subject],
        duplicateHash: makeQuestionHash({ subject: item.subject, topic, questionText }),
        source: "seed",
        createdBy: teacher._id,
        vivaQuestions: [`Explain ${topic} in your own words.`],
        interviewQuestions: [`How would you apply ${topic} in a real project?`]
      }))
    );
    quiz.questions = questions.map((q) => q._id);
    await quiz.save();
    await syncSubjectRepository(item.subject);
  }

  await Badge.create([
    { name: "First Attempt", description: "Complete your first quiz", icon: "sparkles", xpReward: 25 },
    { name: "Revision Hero", description: "Complete all due revisions", icon: "target", xpReward: 50 }
  ]);

  console.log("Seed complete");
  console.log("Logins: student/teacher/admin/institute @skillforge.ai, password password123");
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
