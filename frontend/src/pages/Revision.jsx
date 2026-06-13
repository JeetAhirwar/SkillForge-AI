import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Revision() {
  const [revisions, setRevisions] = useState([]);

  const load = () => api.get("/revisions").then((res) => setRevisions(res.data.revisions)).catch(() => setRevisions([]));
  useEffect(() => { load(); }, []);

  const complete = async (id) => {
    await api.patch(`/revisions/${id}/complete`).catch(() => {});
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Smart Revision Engine</h1>
        <p className="text-slate-600">Wrong answers are scheduled after 1, 3, 7, and 15 days.</p>
      </div>
      {revisions.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No revision items yet. Missed quiz questions will appear here automatically.</div>
      ) : revisions.map((item) => (
        <div key={item._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-brand">{item.subject} • {item.topic}</p>
              <h2 className="mt-1 font-semibold text-ink">{item.question?.questionText}</h2>
              <p className="mt-2 text-sm text-slate-600">{item.question?.explanation}</p>
            </div>
            <button onClick={() => complete(item._id)} className="rounded-lg bg-mint px-4 py-2 text-sm font-semibold text-white">Mark Reviewed</button>
          </div>
        </div>
      ))}
    </div>
  );
}
