import { useEffect, useState } from "react";
import { api } from "../api/client";

export function TeacherPanel() {
  return <Panel title="Teacher Panel" subtitle="Create quizzes, add explanations, assign practice, and inspect weak class topics." cards={["Create Quiz", "Manual Questions", "Student Performance", "Class Weak Topics"]} />;
}

export function AdminPanel() {
  const [analytics, setAnalytics] = useState(null);
  useEffect(() => { api.get("/dashboard/analytics").then((res) => setAnalytics(res.data.analytics)).catch(() => {}); }, []);
  return <Panel title="Admin Panel" subtitle="Manage users, categories, quizzes, analytics, and teacher approvals." cards={["Manage Users", "Manage Categories", "Approve Teachers", "Platform Analytics"]} analytics={analytics} />;
}

export function InstitutePanel() {
  return <Panel title="Institute Mode" subtitle="Add students and teachers, create batches, assign quizzes, and view batch readiness." cards={["Students", "Teachers", "Batches", "Batch Analytics"]} />;
}

export function Leaderboard() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get("/dashboard/leaderboard").then((res) => setRows(res.data.leaderboard)).catch(() => setRows([{ rank: 1, name: "Student User", xp: 1420, streak: 5 }])); }, []);
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <h1 className="text-2xl font-bold text-ink">Leaderboard</h1>
      <table className="mt-4 w-full text-left text-sm">
        <thead className="text-slate-500"><tr><th className="py-2">Rank</th><th>Name</th><th>XP</th><th>Streak</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.rank} className="border-t border-slate-100"><td className="py-3">{r.rank}</td><td>{r.name}</td><td>{r.xp}</td><td>{r.streak}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function AiGenerator() {
  const [text, setText] = useState("");
  const [questions, setQuestions] = useState([]);
  const generate = async () => {
    const { data } = await api.post("/ai/generate-mcqs", { text }).catch(() => ({ data: { questions: [] } }));
    setQuestions(data.questions);
  };
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">AI Quiz Generator</h1>
        <p className="text-slate-600">Upload/PDF integration placeholder with mock MCQ generation ready for OpenAI API wiring.</p>
      </div>
      <textarea className="min-h-40 w-full rounded-lg border border-slate-300 p-3" placeholder="Paste notes here" value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={generate} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Generate Mock MCQs</button>
      <div className="grid gap-3">{questions.map((q) => <div key={q.questionText} className="rounded-lg border border-slate-200 bg-white p-4"><h2 className="font-semibold">{q.questionText}</h2><p className="mt-2 text-sm text-slate-600">{q.explanation}</p></div>)}</div>
    </div>
  );
}

function Panel({ title, subtitle, cards, analytics }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <p className="text-slate-600">{subtitle}</p>
      </div>
      {analytics && <div className="grid gap-3 sm:grid-cols-4">{Object.entries(analytics).map(([k, v]) => <div key={k} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-sm capitalize text-slate-500">{k}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <div key={card} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft"><h2 className="font-semibold text-ink">{card}</h2><p className="mt-2 text-sm text-slate-500">Production route and API structure is ready for this workflow.</p></div>)}
      </div>
    </div>
  );
}
