import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { api } from "../api/client";

const scopes = [
  { label: "Overall", scope: "overall", key: "" },
  { label: "Cyber Security", scope: "subject", key: "Cyber Security" },
  { label: "CSIT802", scope: "course", key: "CSIT802" },
  { label: "Weekly", scope: "weekly", key: "" },
  { label: "Monthly", scope: "monthly", key: "" }
];

export default function Leaderboard() {
  const [active, setActive] = useState(scopes[0]);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams({ scope: active.scope });
    if (active.key) params.set("key", active.key);
    api.get(`/gamification/leaderboard?${params}`).then((res) => setRows(res.data.leaderboard)).catch(() => setRows([]));
  }, [active]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Leaderboard</h1>
        <p className="text-slate-600">Compare XP, streaks, and performance across SkillForge AI.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {scopes.map((scope) => (
          <button
            key={scope.label}
            onClick={() => setActive(scope)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${active.label === scope.label ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-700"}`}
          >
            {scope.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500"><tr><th className="py-2">Rank</th><th>Student</th><th>XP</th><th>Level</th><th>Streak</th><th>Score</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.rank}-${row.user._id}`} className="border-t border-slate-100">
                <td className="py-3 font-semibold text-ink"><span className="inline-flex items-center gap-2"><Trophy className="h-4 w-4 text-brand" />{row.rank}</span></td>
                <td>{row.user.name}</td>
                <td>{row.xp}</td>
                <td>{row.level}</td>
                <td>{row.streak}</td>
                <td>{row.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="mt-4 text-sm text-slate-500">No leaderboard data yet.</p>}
      </div>
    </div>
  );
}
