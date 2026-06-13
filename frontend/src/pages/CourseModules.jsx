import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Clock, FileText, Layers } from "lucide-react";
import { api } from "../api/client";

export default function CourseModules() {
  const { courseCode } = useParams();
  const [modules, setModules] = useState([]);
  const courseMeta = modules[0] || {};

  useEffect(() => {
    api.get(`/courses/${courseCode}/modules`).then((res) => setModules(res.data.modules)).catch(() => setModules([]));
  }, [courseCode]);

  return (
    <div className="space-y-5">
      <div>
        <Link to="/quiz-bank/subject/cyber-security" className="text-sm font-semibold text-brand">Cyber Security</Link>
        <h1 className="mt-1 text-2xl font-bold text-ink">{courseCode} Module Quizzes</h1>
        <p className="text-slate-600">{courseMeta.courseTitle || "Cloud Infrastructure and Services"}</p>
        <p className="text-sm text-slate-500">Subject/Area: {courseMeta.subjectArea || "Cloud Computing"}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {modules.map((quiz) => (
          <article key={quiz._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-brand">{quiz.module}</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">{quiz.title}</h2>
              </div>
              {quiz.isCaseStudy && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Case Study</span>}
            </div>
            <p className="mt-3 text-sm text-slate-600">Subject: {quiz.subjectArea || quiz.subject}</p>
            <p className="text-sm text-slate-600">Course Code: {quiz.courseCode}</p>
            <p className="text-sm text-slate-600">Module: {quiz.moduleName || quiz.topic}</p>
            <div className="mt-5 flex items-center gap-5 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2"><Layers className="h-4 w-4" />{quiz.questionCount} questions</span>
              <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" />{quiz.durationMinutes} min</span>
            </div>
            {quiz.isCaseStudy && (
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-500">
                <FileText className="h-4 w-4" />
                {quiz.caseStudyCount || 0} case studies, {quiz.questionCount} linked questions
              </p>
            )}
            <div className="mt-4 flex items-center justify-between">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{quiz.difficulty}</span>
              <Link to={`/quiz/${quiz._id}/start`} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Start</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
