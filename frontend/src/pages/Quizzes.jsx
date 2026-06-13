import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Layers } from "lucide-react";
import { api } from "../api/client";
import { localQuizzes } from "../utils/mockData";

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState(localQuizzes);
  const [difficulty, setDifficulty] = useState("");

  useEffect(() => {
    api.get("/quizzes?courseCode=CSIT802").then((res) => setQuizzes(res.data.quizzes)).catch(() => setQuizzes(localQuizzes));
  }, []);

  const visible = difficulty ? quizzes.filter((q) => q.difficulty === difficulty) : quizzes;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Quiz Bank</h1>
          <p className="text-slate-600">Module-wise CSIT802 Cloud Computing quizzes generated from your question bank.</p>
        </div>
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">All difficulties</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((quiz) => (
          <Link key={quiz._id} to={`/quizzes/${quiz._id}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand">Subject: {quiz.subject}{quiz.courseCode ? ` - ${quiz.courseCode}` : ""}</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">{quiz.title}</h2>
                <p className="mt-2 text-sm text-slate-500">Module: {quiz.topics?.[0] || quiz.module || "General"}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{quiz.difficulty}</span>
            </div>
            <div className="mt-5 flex items-center gap-5 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2"><Layers className="h-4 w-4" />{quiz.questions?.length || 0} questions</span>
              <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" />{quiz.durationMinutes} min</span>
            </div>
            <span className="mt-5 inline-flex rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Start Quiz</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
