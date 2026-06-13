import { useEffect, useState } from "react";
import { Bookmark, Download, Search, Shuffle, Upload } from "lucide-react";
import { api } from "../api/client";
import { useAuthStore } from "../store/authStore";

const emptyForm = {
  subject: "Cyber Security",
  topic: "",
  difficulty: "Beginner",
  question: "",
  options: "Option A|Option B|Option C|Option D",
  correctAnswer: "",
  explanation: "",
  tags: ""
};

export default function QuestionBank() {
  const user = useAuthStore((state) => state.user);
  const canManage = ["teacher", "admin"].includes(user?.role);
  const [filters, setFilters] = useState({
    search: "",
    subject: "Cloud Computing",
    courseCode: "CSIT802",
    topic: "",
    difficulty: "",
    limit: "100"
  });
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [importText, setImportText] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    const { data } = await api.get(`/question-bank?${params}`).catch(() => ({ data: { questions: [] } }));
    setQuestions(data.questions || []);
  };

  useEffect(() => { load(); }, []);

  const addQuestion = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      options: form.options.split("|").map((item) => item.trim()).filter(Boolean),
      tags: form.tags.split("|").map((item) => item.trim()).filter(Boolean)
    };
    const { data } = await api.post("/question-bank", payload);
    setMessage(`Added ${data.question.id}`);
    setForm(emptyForm);
    load();
  };

  const importJson = async () => {
    const payload = JSON.parse(importText);
    const questionsPayload = Array.isArray(payload) ? payload : payload.questions;
    const { data } = await api.post("/question-bank/import", { questions: questionsPayload });
    setMessage(`Imported ${data.counts.imported}, skipped ${data.counts.skipped}`);
    setImportText("");
    load();
  };

  const loadPractice = async (type) => {
    const params = new URLSearchParams({ courseCode: filters.courseCode, subject: filters.subject, size: "10" });
    const endpoint = type === "wrong" ? "/question-bank/practice/wrong" : `/question-bank/practice/random?${params}`;
    const { data } = await api.get(endpoint).catch(() => ({ data: { questions: [] } }));
    setQuestions(data.questions || []);
    setMessage(type === "wrong" ? "Loaded wrong-question practice" : "Generated random practice set");
  };

  const exportJson = async () => {
    const { data } = await api.get("/question-bank/export?format=json");
    const blob = new Blob([JSON.stringify(data.questions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "question-bank.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const bookmark = async (id) => {
    await api.post(`/question-bank/${id}/bookmark`).catch(() => {});
    setMessage("Question bookmarked");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Question Bank</h1>
          <p className="text-slate-600">SkillForge AI&apos;s subject-wise MCQ repository for scalable practice, imports, exports, bookmarks, and weak-area practice.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => loadPractice("random")} className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white"><Shuffle className="h-4 w-4" />Random</button>
          {user?.role === "student" && <button onClick={() => loadPractice("wrong")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Wrong Practice</button>}
          {canManage && <button onClick={exportJson} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"><Download className="h-4 w-4" />Export JSON</button>}
        </div>
      </div>

      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-soft md:grid-cols-6">
        <input className="rounded-lg border border-slate-300 px-3 py-2 md:col-span-2" placeholder="Search questions" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={filters.subject} onChange={(e) => setFilters({ ...filters, subject: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course code" value={filters.courseCode} onChange={(e) => setFilters({ ...filters, courseCode: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Topic" value={filters.topic} onChange={(e) => setFilters({ ...filters, topic: e.target.value })} />
        <button onClick={load} className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 font-semibold text-white"><Search className="h-4 w-4" />Filter</button>
      </div>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      {canManage && (
        <div className="grid gap-4 xl:grid-cols-2">
          <form onSubmit={addQuestion} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="font-semibold text-ink">Add Question</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
              <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <textarea className="min-h-20 w-full rounded-lg border border-slate-300 p-3" placeholder="Question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Options separated with |" value={form.options} onChange={(e) => setForm({ ...form, options: e.target.value })} />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Correct answer text" value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} />
            <textarea className="min-h-20 w-full rounded-lg border border-slate-300 p-3" placeholder="Explanation" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Tags separated with |" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            <button className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Save Question</button>
          </form>

          <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="font-semibold text-ink">Bulk Import JSON</h2>
            <textarea className="min-h-72 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm" placeholder='[{"subject":"Cyber Security","topic":"SIEM","difficulty":"Intermediate","question":"...","options":["A","B"],"correctAnswer":"B","explanation":"...","tags":["SIEM"]}]' value={importText} onChange={(e) => setImportText(e.target.value)} />
            <button onClick={importJson} className="inline-flex items-center gap-2 rounded-lg bg-mint px-4 py-2 font-semibold text-white"><Upload className="h-4 w-4" />Import JSON</button>
          </div>
        </div>
      )}

      <div className="grid gap-3">
        {questions.map((question) => (
          <article key={question.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
              <div>
                <p className="text-sm font-medium text-brand">{question.id} - {question.courseCode || question.subject} - {question.topic} - {question.difficulty}</p>
                <h2 className="mt-1 font-semibold text-ink">{question.question}</h2>
              </div>
              {user?.role === "student" && question.source !== "file-bank" && <button onClick={() => bookmark(question.id)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700"><Bookmark className="h-4 w-4" />Save</button>}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{question.options.map((option) => <p key={option} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">{option}</p>)}</div>
            {canManage && (
              <>
                <p className="mt-3 text-sm text-slate-600">Answer: <span className="font-semibold text-ink">{question.correctAnswer}</span></p>
                <p className="mt-2 text-sm text-slate-600">{question.explanation}</p>
              </>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
