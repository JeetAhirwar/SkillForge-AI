import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function Revision() {
  const [groups, setGroups] = useState({ revisions: [], today: [], upcoming: [], overdue: [] });

  const load = () =>
    api
      .get("/revisions")
      .then((res) => setGroups(res.data))
      .catch(() => setGroups({ revisions: [], today: [], upcoming: [], overdue: [] }));

  useEffect(() => { load(); }, []);

  const complete = async (id) => {
    await api.patch(`/revisions/${id}/complete`).catch(() => {});
    load();
  };

  const renderGroup = (title, items, emptyText) => (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {items.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">{emptyText}</div>
      ) : items.map((item) => (
        <div key={item._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-brand">{item.subject} - {item.topic}</p>
              <h3 className="mt-1 font-semibold text-ink">{item.question?.questionText}</h3>
              <p className="mt-2 text-sm text-slate-500">Next interval: {item.nextIntervalDays || "-"} day review</p>
            </div>
            <button onClick={() => complete(item._id)} className="rounded-lg bg-mint px-4 py-2 text-sm font-semibold text-white">Mark Reviewed</button>
          </div>
        </div>
      ))}
    </section>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Smart Revision Engine</h1>
          <p className="text-slate-600">Wrong answers are scheduled after 1, 3, 7, and 15 days.</p>
        </div>
        <Link to="/revision/wrong-questions" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Wrong Question Practice</Link>
      </div>

      {groups.revisions.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No revision items yet. Missed quiz questions will appear here automatically.</div>
      ) : (
        <>
          {renderGroup("Today's Revision", groups.today || [], "Nothing due today.")}
          {renderGroup("Overdue Revision", groups.overdue || [], "No overdue revision.")}
          {renderGroup("Upcoming Revision", groups.upcoming || [], "No upcoming revision scheduled.")}
        </>
      )}
    </div>
  );
}
