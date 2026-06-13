import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ProgressBar from "../components/ProgressBar";

export default function AssignedQuizzes() {
  const [assignments, setAssignments] = useState([]);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    api.get("/institute/assignments").then((res) => setAssignments(res.data.assignments)).catch(() => setAssignments([]));
    api.get("/institute/batches").then((res) => setBatches(res.data.batches)).catch(() => setBatches([]));
  }, []);

  const progress = assignments.length ? Math.round((assignments.filter((item) => item.completionPercent > 0).length / assignments.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Assigned Quizzes</h1>
        <p className="text-slate-600">View your batch assignments, due dates, and start assigned quizzes.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <ProgressBar label="Batch assignment progress" value={progress} />
        <div className="mt-4 flex flex-wrap gap-2">
          {batches.map((batch) => <span key={batch._id} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{batch.name}</span>)}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {assignments.map((assignment) => (
          <article key={assignment._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-sm font-medium text-brand">{assignment.batch?.name}</p>
            <h2 className="mt-1 font-semibold text-ink">{assignment.quiz?.title}</h2>
            <p className="mt-2 text-sm text-slate-600">Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "No due date"}</p>
            <p className="text-sm text-slate-600">Timer: {assignment.timerMinutes || assignment.quiz?.durationMinutes || 15} min</p>
            <p className="text-sm text-slate-600">Passing score: {assignment.passingScore}%</p>
            <div className="mt-4">
              <ProgressBar label="Completion" value={assignment.completionPercent || 0} />
            </div>
            <Link to={`/quiz/${assignment.quiz?._id}/start`} className="mt-5 inline-flex rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Start Quiz</Link>
          </article>
        ))}
      </div>
      {assignments.length === 0 && <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No assigned quizzes yet.</div>}
    </div>
  );
}
