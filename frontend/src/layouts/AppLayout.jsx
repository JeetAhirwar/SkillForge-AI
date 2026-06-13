import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Database, GraduationCap, Home, LogOut, ShieldCheck, UserCircle } from "lucide-react";
import { useAuthStore } from "../store/authStore";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/quiz-bank", label: "Quiz Bank", icon: GraduationCap },
  { to: "/question-bank", label: "Questions", icon: Database, roles: ["teacher", "admin"] },
  { to: "/revision", label: "Revision", icon: ShieldCheck },
  { to: "/profile", label: "Profile", icon: UserCircle }
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const visible = nav.filter((item) => !item.roles || item.roles.includes(user?.role));

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white p-4 lg:block">
        <div className="mb-8">
          <p className="text-xl font-bold text-ink">SkillForge AI</p>
          <p className="text-xs font-semibold text-brand">by GhostCode Dynamics</p>
          <p className="mt-1 text-sm text-slate-500">Build Skills. Crack Interviews. Get Hired.</p>
        </div>
        <nav className="space-y-1">
          {visible.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div>
            <p className="font-semibold text-ink">{user?.name}</p>
            <p className="text-xs uppercase tracking-wide text-slate-500">{user?.role}</p>
          </div>
          <button
            className="focus-ring inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </header>
        <nav className="grid grid-cols-5 gap-1 border-b border-slate-200 bg-white px-2 py-2 lg:hidden">
          {visible.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium ${
                  isActive ? "bg-brand text-white" : "text-slate-600"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mx-auto max-w-7xl p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
