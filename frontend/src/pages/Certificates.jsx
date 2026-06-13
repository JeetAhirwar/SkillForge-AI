import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Download, Lock, Sparkles } from "lucide-react";
import { api } from "../api/client";

export default function Certificates() {
  const [data, setData] = useState({ earned: [], eligible: [], locked: [] });
  const [message, setMessage] = useState("");

  const load = () => api.get("/certificates").then((res) => setData(res.data)).catch(() => setData({ earned: [], eligible: [], locked: [] }));

  useEffect(() => { load(); }, []);

  const generate = async (attemptId) => {
    const { data: response } = await api.post("/certificates/generate", { attemptId });
    setMessage(`Certificate generated: ${response.certificate.certificateId}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Certificates</h1>
        <p className="text-slate-600">Track earned, eligible, and locked SkillForge AI certificates.</p>
      </div>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Earned Certificates</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.earned.length ? data.earned.map((certificate) => (
            <article key={certificate._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-white">Earned</span>
                  <h3 className="mt-3 font-semibold text-ink">{certificate.quiz?.courseCode || "SkillForge"} - {certificate.quiz?.moduleName || certificate.quiz?.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">Score: {certificate.score}%</p>
                  <p className="text-sm text-slate-500">ID: {certificate.certificateId}</p>
                </div>
                <Award className="h-6 w-6 text-brand" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/certificates/${certificate._id}`} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">View</Link>
                <Link to={`/certificates/${certificate._id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"><Download className="h-4 w-4" />Download</Link>
              </div>
            </article>
          )) : <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">No earned certificates yet.</p>}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Eligible Certificates</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.eligible.length ? data.eligible.map((item) => (
            <article key={item.attempt} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">Eligible</span>
              <h3 className="mt-3 font-semibold text-ink">{item.quiz?.courseCode || "Quiz"} - {item.quiz?.moduleName || item.quiz?.title}</h3>
              <p className="mt-1 text-sm text-slate-600">Score: {item.score}%</p>
              <p className="text-sm text-slate-500">Required: {item.requiredScore}%</p>
              <button onClick={() => generate(item.attempt)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-mint px-4 py-2 text-sm font-semibold text-white"><Sparkles className="h-4 w-4" />Generate Certificate</button>
            </article>
          )) : <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">No pending eligible certificates.</p>}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Locked Certificates</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.locked.map((item) => (
            <article key={item.quiz?._id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-slate-400" />
                <div>
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">Locked</span>
                  <h3 className="mt-3 font-semibold text-ink">{item.quiz?.courseCode || "Quiz"} - {item.quiz?.moduleName || item.quiz?.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.reason}</p>
                  <p className="text-sm text-slate-500">Required score: {item.requiredScore}%</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
