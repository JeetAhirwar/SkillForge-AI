import InterviewQuestion from "../models/InterviewQuestion.js";

const starterQuestions = [
  {
    section: "technical",
    question: "Explain how elasticity and auto-scaling help a cloud application during sudden traffic spikes.",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Computing Fundamentals",
    tags: ["Elasticity", "Auto-Scaling"]
  },
  {
    section: "technical",
    question: "Compare IaaS, PaaS, and SaaS with one practical use case for each.",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Application",
    tags: ["IaaS", "PaaS", "SaaS"]
  },
  {
    section: "technical",
    question: "How would you secure patient data hosted in the cloud for a healthcare platform?",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Security and Migration to Cloud",
    tags: ["HIPAA", "GDPR", "Encryption"]
  },
  {
    section: "hr",
    question: "Tell me about yourself and connect your learning journey to the role you are applying for.",
    subjectArea: "Placement",
    tags: ["Self Introduction"]
  },
  {
    section: "hr",
    question: "Describe a time when you struggled with a technical topic and how you improved.",
    subjectArea: "Placement",
    tags: ["Growth Mindset"]
  },
  {
    section: "viva",
    question: "What is virtualization, and why is it important in cloud computing?",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Computing Fundamentals",
    tags: ["Virtualization"]
  },
  {
    section: "viva",
    question: "What is the purpose of an SLA in cloud service management?",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Services Management",
    tags: ["SLA", "QoS"]
  },
  {
    section: "scenario",
    question: "A startup wants to avoid vendor lock-in while using public cloud services. What architecture would you recommend?",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Cloud Security and Migration to Cloud",
    tags: ["Vendor Lock-in", "Multi-Cloud", "Containers"]
  },
  {
    section: "scenario",
    question: "An e-commerce application slows down during festive sales. What cloud-native changes would you propose?",
    subjectArea: "Cloud Computing",
    courseCode: "CSIT802",
    moduleName: "Case Study: Application Development",
    tags: ["Microservices", "Load Balancing", "Auto-Scaling"]
  }
];

export const ensureInterviewQuestions = async () => {
  const existing = await InterviewQuestion.countDocuments();
  if (existing > 0) return;
  await InterviewQuestion.insertMany(starterQuestions);
};
