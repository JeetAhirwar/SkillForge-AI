import { useState } from "react";
import { Bot, Save, Upload } from "lucide-react";
import { api } from "../api/client";

const defaultForm = {
  text: "",
  fileName: "",
  subject: "Cloud Computing",
  topLevelCategory: "Cyber Security",
  subjectArea: "Cloud Computing",
  courseCode: "CSIT802",
  courseTitle: "Cloud Infrastructure and Services",
  topic: "Cloud Computing Fundamentals",
  moduleName: "Cloud Computing Fundamentals",
  difficulty: "Intermediate",
  count: 5
};

export default function AiGeneratorPage() {
  const [form, setForm] = useState(defaultForm);
  const [questions, setQuestions] = useState([]);
  const [message, setMessage] = useState("");

  const generate = async (mode = "text") => {
    const endpoint = mode === "pdf" ? "/ai/generate-from-pdf" : "/ai/generate-from-text";
    const { data } = await api.post(endpoint, form);
    setQuestions((data.questions || []).map((question) => ({ ...question, approved: true })));
    setMessage(data.warning || "Mock questions generated");
  };

  const updateQuestion = (index, patch) => {
    setQuestions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions((items) => items.map((item, itemIndex) => {
      if (itemIndex !== questionIndex) return item;
      const options = [...item.options];
      options[optionIndex] = value;
      return { ...item, options, correctAnswer: options[item.correctOption] };
    }));
  };

  const saveApproved = async () => {
    const payload = questions
      .filter((question) => question.approved)
      .map((question) => ({
        ...question,
        ...form,
        topic: question.topic || form.topic,
        moduleName: question.moduleName || form.moduleName,
        tags: Array.isArray(question.tags) ? question.tags : String(question.tags || "").split("|").map((tag) => tag.trim()).filter(Boolean)
      }));
    const { data } = await api.post("/ai/save-generated-questions", { questions: payload });
    setMessage(`Saved ${data.counts.imported}, skipped ${data.counts.skipped}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">AI Quiz Generator</h1>
        <p className="text-slate-600">Mock MCQ generation for teachers, admins, and institutes. No paid AI API is called yet.</p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Placeholder mode: this page uses deterministic mock questions. Future OpenAI prompts, backend API keys, PDF extraction, and validation will be wired inside the backend AI service only.
      </div>

      <section className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-soft xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-ink">Paste notes/text</label>
          <textarea
            className="min-h-72 w-full rounded-lg border border-slate-300 p-3"
            placeholder="Paste notes, syllabus points, or lesson text here..."
            value={form.text}
            onChange={(event) => setForm({ ...form, text: event.target.value })}
          />
          <div className="rounded-lg border border-dashed border-slate-300 p-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
              <Upload className="h-5 w-5 text-brand" />
              <span>{form.fileName || "PDF upload placeholder. Select a file name for mock generation."}</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(event) => setForm({ ...form, fileName: event.target.files?.[0]?.name || "" })}
              />
            </label>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid gap-3">
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course code" value={form.courseCode} onChange={(event) => setForm({ ...form, courseCode: event.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Topic" value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value, moduleName: event.target.value })} />
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
            <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" min="1" max="20" value={form.count} onChange={(event) => setForm({ ...form, count: event.target.value })} />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={() => generate("text")} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-semibold text-white"><Bot className="h-4 w-4" />Generate Quiz</button>
            <button onClick={() => generate("pdf")} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700">Mock PDF Generate</button>
          </div>
        </div>
      </section>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      {questions.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Review Generated Questions</h2>
              <p className="text-sm text-slate-500">Edit and approve questions before saving them to the question bank.</p>
            </div>
            <button onClick={saveApproved} className="inline-flex items-center gap-2 rounded-lg bg-mint px-4 py-2 font-semibold text-white"><Save className="h-4 w-4" />Save Approved</button>
          </div>

          <div className="grid gap-4">
            {questions.map((question, index) => (
              <article key={question.tempId || index} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                    <input type="checkbox" checked={question.approved} onChange={(event) => updateQuestion(index, { approved: event.target.checked })} />
                    Approve question {index + 1}
                  </label>
                  {!question.valid && <span className="rounded-full bg-coral px-3 py-1 text-xs font-semibold text-white">Needs fixes</span>}
                </div>
                <textarea className="min-h-20 w-full rounded-lg border border-slate-300 p-3 font-semibold text-ink" value={question.questionText} onChange={(event) => updateQuestion(index, { questionText: event.target.value })} />
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {question.options.map((option, optionIndex) => (
                    <input key={optionIndex} className="rounded-lg border border-slate-300 px-3 py-2" value={option} onChange={(event) => updateOption(index, optionIndex, event.target.value)} />
                  ))}
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  <select className="rounded-lg border border-slate-300 px-3 py-2" value={question.correctOption} onChange={(event) => updateQuestion(index, { correctOption: Number(event.target.value), correctAnswer: question.options[Number(event.target.value)] })}>
                    {question.options.map((option, optionIndex) => <option key={optionIndex} value={optionIndex}>Correct: {option}</option>)}
                  </select>
                  <input className="rounded-lg border border-slate-300 px-3 py-2" value={question.difficulty} onChange={(event) => updateQuestion(index, { difficulty: event.target.value })} />
                  <input className="rounded-lg border border-slate-300 px-3 py-2" value={Array.isArray(question.tags) ? question.tags.join("|") : question.tags || ""} onChange={(event) => updateQuestion(index, { tags: event.target.value })} />
                </div>
                <textarea className="mt-3 min-h-20 w-full rounded-lg border border-slate-300 p-3 text-sm" value={question.explanation} onChange={(event) => updateQuestion(index, { explanation: event.target.value })} />
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
