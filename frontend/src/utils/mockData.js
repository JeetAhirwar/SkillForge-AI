export const fallbackDashboard = {
  stats: {
    totalQuizzesAttempted: 8,
    averageScore: 76,
    weakSubjects: [{ subject: "Networking", accuracy: 58 }, { subject: "SQL", accuracy: 64 }],
    dailyStreak: 5,
    xp: 1420,
    jobReadinessScore: 72,
    revisionCompletion: 62
  },
  todayRevision: [],
  recentQuizzes: [
    { _id: "1", quiz: { title: "Cyber Security Fundamentals", subject: "Cyber Security", difficulty: "Beginner" }, accuracy: 82 },
    { _id: "2", quiz: { title: "React and Node Placement Drill", subject: "MERN Stack", difficulty: "Intermediate" }, accuracy: 70 }
  ],
  recommendedTopics: ["Networking", "SQL joins", "Express middleware"]
};

export const localQuizzes = [
  {
    _id: "local-1",
    title: "Cyber Security Fundamentals",
    subject: "Cyber Security",
    difficulty: "Beginner",
    durationMinutes: 10,
    category: { name: "Cyber Security", color: "#2563eb" },
    questions: [
      {
        _id: "q1",
        questionText: "What does Confidentiality protect?",
        options: ["Data secrecy", "Server uptime", "Code formatting", "Disk speed"],
        correctOption: 0,
        explanation: "Confidentiality makes sure only authorized people can access sensitive data.",
        topic: "CIA Triad"
      },
      {
        _id: "q2",
        questionText: "Which attack uses deceptive emails or pages?",
        options: ["Phishing", "Hashing", "Load balancing", "Caching"],
        correctOption: 0,
        explanation: "Phishing tricks users into sharing private information.",
        topic: "Phishing"
      }
    ]
  },
  {
    _id: "local-2",
    title: "MERN Placement Drill",
    subject: "MERN Stack",
    difficulty: "Intermediate",
    durationMinutes: 12,
    category: { name: "MERN Stack", color: "#0f9f8f" },
    questions: [
      {
        _id: "q3",
        questionText: "Which React hook stores local state?",
        options: ["useState", "usePath", "useJwt", "useDb"],
        correctOption: 0,
        explanation: "useState stores component-level state.",
        topic: "React"
      }
    ]
  }
];
