import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { api } from "../api/client";

export default function WrongQuestions() {
  const [items, setItems] = useState([]);
  const [practiceMode, setPracticeMode] = useState(false);

  const load = () => api.get("/revision/wrong-questions").then((res) => setItems(res.data.wrongQuestions)).catch(() => setItems([]));

  useEffect(() => { load(); }, []);

  const mastered = async (id) => {
    await api.patch(`/revisions/${id}/mastered`).catch(() => {});
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Wrong Question Practice</h1>
          <p className="text-slate-600">Retry questions you missed and mark them mastered when confident.</p>
        </div>
        <button
          onClick={() => setPracticeMode((value) => !value)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
        >
          <RotateCcw className="h-4 w-4" />
          {practiceMode ? "Review List" : "Retry Mode"}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No wrong questions pending. Nice work.</div>
      ) : (
        <div className="grid gap-4">
          {items.map((item, index) => (
            <article key={item.revisionId} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-brand">{item.question.subjectArea || item.question.subject} - {item.question.topic}</p>
                  <h2 className="mt-1 font-semibold text-ink">{practiceMode ? `Retry Question ${index + 1}` : item.question.questionText}</h2>
                  <p className="mt-2 text-sm text-slate-500">Wrong count: {item.wrongCount} - {item.question.difficulty}</p>
                </div>
                <button onClick={() => mastered(item.revisionId)} className="inline-flex items-center gap-2 rounded-lg bg-mint px-4 py-2 text-sm font-semibold text-white">
                  <CheckCircle2 className="h-4 w-4" />
                  Mastered
                </button>
              </div>
              {practiceMode && (
                <div className="mt-4">
                  <h3 className="font-semibold text-ink">{item.question.questionText}</h3>
                  <div className="mt-3 grid gap-2">
                    {item.question.options?.map((option) => (
                      <button key={option} className="rounded-lg border border-slate-200 px-3 py-2 text-left text-sm text-slate-700 hover:border-brand hover:bg-blue-50">
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
