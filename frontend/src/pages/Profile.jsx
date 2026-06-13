import { Mail, ShieldCheck, Trophy, UserCircle } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import MetricCard from "../components/MetricCard";

export default function Profile() {
  const user = useAuthStore((state) => state.user);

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
        <MetricCard label="XP" value={user?.xp || 0} icon={Trophy} hint={`${user?.streak || 0} day streak`} />
      </div>
    </div>
  );
}
