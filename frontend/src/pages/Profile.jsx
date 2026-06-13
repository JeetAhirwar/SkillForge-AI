import { useEffect, useState } from "react";
import { Award, Flame, Mail, ShieldCheck, Trophy, UserCircle } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";
import ProgressBar from "../components/ProgressBar";

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const [gamification, setGamification] = useState(null);

  useEffect(() => {
    api.get("/gamification/profile").then((res) => setGamification(res.data.profile)).catch(() => setGamification(null));
  }, []);

  const xp = gamification?.totalXP ?? user?.xp ?? 0;
  const level = gamification?.level ?? Math.floor(xp / 250) + 1;
  const levelProgress = Math.min(Math.round((xp % 250) / 250 * 100), 100);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Profile</h1>
        <p className="text-slate-600">Your SkillForge AI account, role, streak, and XP summary.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-blue-50 text-brand">
            <UserCircle className="h-9 w-9" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-ink">{user?.name}</h2>
            <p className="text-sm text-slate-500">SkillForge AI by GhostCode Dynamics</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Email" value={user?.email || "-"} icon={Mail} />
        <MetricCard label="Role" value={user?.role || "-"} icon={ShieldCheck} />
        <MetricCard label="XP" value={xp} icon={Trophy} hint={`Rank #${gamification?.rank || "-"} - Level ${level}`} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Level" value={level} icon={Award} hint={`${gamification?.nextLevelXP || level * 250} XP for next level`} />
        <MetricCard label="Current Streak" value={`${gamification?.streak ?? user?.streak ?? 0} days`} icon={Flame} />
        <MetricCard label="Longest Streak" value={`${gamification?.longestStreak ?? user?.longestStreak ?? 0} days`} icon={Flame} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Level Progress</h2>
        <div className="mt-4">
          <ProgressBar label={`Level ${level}`} value={levelProgress} />
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Badges Earned</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {gamification?.badges?.length ? gamification.badges.map((badge) => (
            <div key={badge._id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-ink">{badge.name}</p>
              <p className="mt-1 text-sm text-slate-600">{badge.description}</p>
              <p className="mt-2 text-xs font-semibold text-brand">+{badge.xpReward} XP</p>
            </div>
          )) : <p className="text-sm text-slate-500">Badges will appear as you complete milestones.</p>}
        </div>
      </div>
    </div>
  );
}
