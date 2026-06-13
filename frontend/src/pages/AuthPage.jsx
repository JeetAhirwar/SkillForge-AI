import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "student@skillforge.ai", password: "password123", role: "student" });
  const [error, setError] = useState("");
  const { login, register, loading } = useAuthStore();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await (isRegister ? register(form) : login(form.email, form.password));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed. Check API server and credentials.");
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex items-center px-6 py-10 lg:px-16">
        <div className="w-full max-w-md">
          <p className="text-3xl font-bold text-ink">SkillForge AI</p>
          <p className="mt-1 text-sm font-semibold text-brand">by GhostCode Dynamics</p>
          <p className="mt-2 text-slate-600">Build Skills. Crack Interviews. Get Hired.</p>
          <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            {isRegister && (
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            )}
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {isRegister && (
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="institute">Institute Admin</option>
              </select>
            )}
            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button className="focus-ring w-full rounded-lg bg-brand px-4 py-2 font-semibold text-white" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create account" : "Login"}
            </button>
          </form>
          <p className="mt-4 text-sm text-slate-600">
            {isRegister ? "Already registered?" : "New here?"}{" "}
            <Link className="font-semibold text-brand" to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Login" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
      <section className="hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="max-w-xl">
          <p className="text-5xl font-bold leading-tight">Practice turns into revision. Revision turns into interview confidence.</p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {["Smart Revision", "Daily Streaks", "Placement Readiness"].map((item) => (
              <div key={item} className="rounded-lg border border-white/15 bg-white/10 p-4 text-sm">{item}</div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
