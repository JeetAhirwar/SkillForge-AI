import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { api } from "../api/client";

const fallbackCourses = [
  {
    courseCode: "CSIT802",
    title: "Cloud Infrastructure and Services",
    courseTitle: "Cloud Infrastructure and Services",
    subjectArea: "Cloud Computing",
    subject: "Cloud Computing",
    quizCount: 6,
    questionCount: 90,
    available: true
  },
  {
    courseCode: "CSIT803",
    title: "Unix/Linux Programming",
    courseTitle: "Unix/Linux Programming",
    subjectArea: "Unix/Linux",
    subject: "Unix/Linux",
    quizCount: 0,
    questionCount: 0,
    available: false
  },
  {
    courseCode: "CSIT804",
    title: "TBD",
    courseTitle: "TBD",
    subjectArea: "TBD",
    subject: "TBD",
    quizCount: 0,
    questionCount: 0,
    available: false
  }
];

export default function SubjectCourses() {
  const { subjectSlug } = useParams();
  const [subject, setSubject] = useState({ name: "Cyber Security" });
  const [courses, setCourses] = useState(fallbackCourses);

  useEffect(() => {
    api
      .get(`/subjects/${subjectSlug}/courses`)
      .then((res) => {
        setSubject(res.data.subject);
        setCourses(res.data.courses);
      })
      .catch(() => {
        setSubject({ name: subjectSlug?.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ") });
        setCourses(subjectSlug === "cyber-security" ? fallbackCourses : []);
      });
  }, [subjectSlug]);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/quiz-bank" className="text-sm font-semibold text-brand">Quiz Bank</Link>
        <h1 className="mt-1 text-2xl font-bold text-ink">{subject.name}</h1>
        <p className="text-slate-600">Select a course to view its module-wise playable quizzes.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const card = (
            <article className={`h-full rounded-lg border p-5 shadow-soft transition ${course.available ? "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-brand" : "border-slate-200 bg-slate-50"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-brand">Course Code: {course.courseCode}</p>
                  <h2 className="mt-1 text-xl font-semibold text-ink">{course.courseCode}</h2>
                </div>
                <div className="rounded-lg bg-blue-50 p-3 text-brand"><BookOpen className="h-5 w-5" /></div>
              </div>
              <p className="mt-4 text-sm font-semibold text-ink">{course.courseTitle || course.title}</p>
              <p className="mt-1 text-sm text-slate-600">Subject/Area: {course.subjectArea || course.subject}</p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2"><Layers className="h-4 w-4" />{course.quizCount} modules</span>
                <span>{course.questionCount} questions</span>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{course.available ? "Available" : "Coming soon"}</span>
                {course.available && <ArrowRight className="h-4 w-4 text-brand" />}
              </div>
            </article>
          );

          return course.available
            ? <Link key={course.courseCode} to={`/quiz-bank/course/${course.courseCode}`}>{card}</Link>
            : <div key={course.courseCode}>{card}</div>;
        })}
      </div>
    </div>
  );
}
