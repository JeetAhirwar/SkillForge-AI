import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = () =>
    api.get("/notifications?limit=5")
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {
        setNotifications([]);
        setUnreadCount(0);
      });

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    load();
  };

  const markAll = async () => {
    await api.patch("/notifications/read-all").catch(() => {});
    load();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-lg border border-slate-200 p-2 text-slate-700"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-coral px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-3 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-ink">Notifications</p>
            <button onClick={markAll} className="text-xs font-semibold text-brand">Mark all read</button>
          </div>
          <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
            {notifications.length ? notifications.map((item) => (
              <button key={item._id} onClick={() => markRead(item._id)} className={`w-full rounded-lg p-3 text-left text-sm ${item.unread ? "bg-blue-50" : "bg-slate-50"}`}>
                <p className="font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-slate-600">{item.message}</p>
              </button>
            )) : <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">No notifications yet.</p>}
          </div>
          <Link onClick={() => setOpen(false)} to="/notifications" className="mt-3 block rounded-lg bg-brand px-3 py-2 text-center text-sm font-semibold text-white">View all</Link>
        </div>
      )}
    </div>
  );
}
