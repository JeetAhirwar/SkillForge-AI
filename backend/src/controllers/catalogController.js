import Category from "../models/Category.js";
import Quiz from "../models/Quiz.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const subjectCards = [
  { name: "Cyber Security", description: "Security specialization courses, cloud modules, defensive practice, and assessments." },
  { name: "MySQL", description: "SQL queries, joins, database design, and optimization." },
  { name: "MERN Stack", description: "MongoDB, Express, React, and Node placement practice." },
  { name: "Python", description: "Programming fundamentals and applied problem solving." },
  { name: "Linux", description: "Commands, permissions, shell, and administration basics." },
  { name: "Computer Networking", description: "OSI, IP addressing, routing, and network services." }
];

const plannedCourses = [
  {
    courseCode: "CSIT802",
    topLevelCategory: "Cyber Security",
    subject: "Cloud Computing",
    subjectArea: "Cloud Computing",
    title: "Cloud Infrastructure and Services",
    courseTitle: "Cloud Infrastructure and Services"
  },
  {
    courseCode: "CSIT803",
    topLevelCategory: "Cyber Security",
    subject: "Unix/Linux",
    subjectArea: "Unix/Linux",
    title: "Unix/Linux Programming",
    courseTitle: "Unix/Linux Programming"
  },
  {
    courseCode: "CSIT804",
    topLevelCategory: "Cyber Security",
    subject: "TBD",
    subjectArea: "TBD",
    title: "TBD",
    courseTitle: "TBD"
  }
];

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const decorateCourse = (course, counts) => ({
  ...course,
  slug: slugify(course.topLevelCategory),
  quizCount: counts.get(course.courseCode)?.quizCount || 0,
  questionCount: counts.get(course.courseCode)?.questionCount || 0,
  available: (counts.get(course.courseCode)?.quizCount || 0) > 0
});

const moduleDisplayOrder = new Map([
  ["Cloud Computing Fundamentals", 1],
  ["Cloud Application", 2],
  ["Cloud Services Management", 3],
  ["Cloud Security and Migration to Cloud", 4],
  ["Case Study: Application Development", 5],
  ["Course Assignment Case Study Based", 6]
]);

export const listSubjects = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).select("name color icon description");
  const categoryNames = new Set(categories.map((category) => category.name));
  const merged = subjectCards.map((subject) => {
    const category = categories.find((item) => item.name === subject.name);
    const courseAvailable = plannedCourses.some((course) => course.topLevelCategory === subject.name);
    return {
      ...subject,
      slug: slugify(subject.name),
      color: category?.color || "#2563eb",
      available: categoryNames.has(subject.name) || courseAvailable
    };
  });
  res.json({ subjects: merged });
});

export const listCourses = asyncHandler(async (req, res) => {
  const quizCounts = await Quiz.aggregate([
    { $match: { courseCode: { $exists: true, $ne: "" }, isPublished: true } },
    { $group: { _id: "$courseCode", quizCount: { $sum: 1 }, questionCount: { $sum: { $size: "$questions" } } } }
  ]);
  const counts = new Map(quizCounts.map((item) => [item._id, item]));
  res.json({
    courses: plannedCourses.map((course) => decorateCourse(course, counts))
  });
});

export const listSubjectCourses = asyncHandler(async (req, res) => {
  const subjectSlug = slugify(req.params.subjectSlug);
  const quizCounts = await Quiz.aggregate([
    { $match: { courseCode: { $exists: true, $ne: "" }, isPublished: true } },
    { $group: { _id: "$courseCode", quizCount: { $sum: 1 }, questionCount: { $sum: { $size: "$questions" } } } }
  ]);
  const counts = new Map(quizCounts.map((item) => [item._id, item]));
  const subject = subjectCards.find((item) => slugify(item.name) === subjectSlug);
  const courses = plannedCourses
    .filter((course) => slugify(course.topLevelCategory) === subjectSlug)
    .map((course) => decorateCourse(course, counts));

  res.json({
    subject: subject ? { ...subject, slug: slugify(subject.name) } : { name: req.params.subjectSlug, slug: subjectSlug },
    courses
  });
});

export const listCourseModules = asyncHandler(async (req, res) => {
  const courseCode = String(req.params.courseCode || "").toUpperCase();
  const quizzes = await Quiz.find({ courseCode, isPublished: true })
    .populate("questions", "_id")
    .sort({ module: 1, title: 1 });

  const modules = quizzes
    .map((quiz) => ({
      _id: quiz._id,
      title: quiz.title,
      topLevelCategory: quiz.topLevelCategory,
      subject: quiz.subject,
      subjectArea: quiz.subjectArea || quiz.subject,
      courseCode: quiz.courseCode,
      courseTitle: quiz.courseTitle,
      module: quiz.module,
      moduleName: quiz.moduleName || quiz.topics?.[0],
      topic: quiz.topics?.[0],
      difficulty: quiz.difficulty,
      durationMinutes: quiz.durationMinutes,
      isCaseStudy: quiz.isCaseStudy || /case study/i.test(`${quiz.title} ${quiz.topics?.[0]}`),
      caseStudyCount: quiz.caseStudyCount || 0,
      questionCount: quiz.questions.length
    }))
    .sort((a, b) => {
      const aOrder = moduleDisplayOrder.get(a.moduleName) || 99;
      const bOrder = moduleDisplayOrder.get(b.moduleName) || 99;
      return aOrder - bOrder || a.title.localeCompare(b.title);
    });

  res.json({ courseCode, modules });
});
