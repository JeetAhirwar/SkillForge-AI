import { useEffect, useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { api } from "../api/client";

const types = ["", "quiz_assigned", "quiz_due_soon", "quiz_completed", "certificate_earned", "revision_pending", "teacher_feedback", "admin_announcement"];

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [type, setType] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const load = () => {
    const params = new URLSearchParams();
    if (unreadOnly) params.set("unread", "true");
    if (type) params.set("type", type);
    api.get(`/notifications?${params}`).then((res) => {
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    }).catch(() => setNotifications([]));
  };

  useEffect(() => { load(); }, [unreadOnly, type]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    load();
  };

  const markAll = async () => {
    await api.patch("/notifications/read-all").catch(() => {});
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notifications</h1>
          <p className="text-slate-600">{unreadCount} unread notifications</p>
        </div>
        <button onClick={markAll} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Mark all as read</button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} />
          Unread only
        </label>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={type} onChange={(event) => setType(event.target.value)}>
          {types.map((item) => <option key={item || "all"} value={item}>{item || "All types"}</option>)}
        </select>
      </div>

      <div className="grid gap-3">
        {notifications.map((item) => (
          <article key={item._id} className={`rounded-lg border border-slate-200 bg-white p-5 shadow-soft ${item.unread ? "border-l-4 border-l-brand" : ""}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-3">
                <Bell className="mt-1 h-5 w-5 text-brand" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.type}</p>
                  <h2 className="mt-1 font-semibold text-ink">{item.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
              </div>
              {item.unread && <button onClick={() => markRead(item._id)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"><CheckCircle2 className="h-4 w-4" />Mark read</button>}
            </div>
          </article>
        ))}
        {!notifications.length && <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No notifications found.</div>}
      </div>
    </div>
  );
}
