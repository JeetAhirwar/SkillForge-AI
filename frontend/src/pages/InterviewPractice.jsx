import { useEffect, useMemo, useState } from "react";
import { Bookmark, CheckCircle2, MessageSquareText } from "lucide-react";
import { api } from "../api/client";
import ProgressBar from "../components/ProgressBar";

const sectionTone = {
  technical: "bg-blue-50 text-brand",
  hr: "bg-emerald-50 text-emerald-700",
  viva: "bg-amber-50 text-amber-700",
  scenario: "bg-slate-100 text-slate-700"
};

export default function InterviewPractice() {
  const [sections, setSections] = useState([]);
  const [progress, setProgress] = useState({ practicedCount: 0, totalQuestions: 0, completionPercent: 0 });
  const [activeSection, setActiveSection] = useState("technical");

  const load = () =>
    api
      .get("/interview")
      .then((res) => {
        setSections(res.data.sections);
        setProgress(res.data.progress);
        setActiveSection(res.data.sections?.[0]?.key || "technical");
      })
      .catch(() => {
        setSections([]);
        setProgress({ practicedCount: 0, totalQuestions: 0, completionPercent: 0 });
      });

  useEffect(() => { load(); }, []);

  const visibleSection = useMemo(
    () => sections.find((section) => section.key === activeSection) || sections[0],
    [sections, activeSection]
  );

  const markPracticed = async (id) => {
    await api.post(`/interview/${id}/practice`).catch(() => {});
    load();
  };

  const toggleBookmark = async (id) => {
    await api.post(`/interview/${id}/bookmark`).catch(() => {});
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Interview Practice</h1>
          <p className="text-slate-600">Practice technical, HR, viva, and scenario-based questions for placement readiness.</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft sm:min-w-72">
          <p className="text-sm font-semibold text-ink">Interview Progress</p>
          <div className="mt-3">
            <ProgressBar label={`${progress.practicedCount} of ${progress.totalQuestions} practiced`} value={progress.completionPercent} />
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {sections.map((section) => {
          const practiced = section.questions.filter((question) => question.practiced).length;
          const total = section.questions.length;
          return (
            <button
              key={section.key}
              onClick={() => setActiveSection(section.key)}
              className={`rounded-lg border p-4 text-left shadow-soft transition ${activeSection === section.key ? "border-brand bg-white" : "border-slate-200 bg-white hover:border-brand"}`}
            >
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${sectionTone[section.key] || "bg-slate-100 text-slate-700"}`}>
                {section.label}
              </span>
              <p className="mt-3 text-sm text-slate-600">{practiced} of {total} practiced</p>
            </button>
          );
        })}
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">{visibleSection?.label || "Questions"}</h2>
          <p className="text-sm text-slate-500">Mark questions as practiced when you can answer them confidently.</p>
        </div>

        {visibleSection?.questions?.length ? visibleSection.questions.map((item) => (
          <article key={item._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${sectionTone[item.section] || "bg-slate-100 text-slate-700"}`}>
                    {item.section}
                  </span>
                  {item.courseCode && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{item.courseCode}</span>}
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{item.difficulty}</span>
                </div>
                <h3 className="mt-3 font-semibold text-ink">{item.question}</h3>
                <p className="mt-2 text-sm text-slate-500">{item.subjectArea}{item.moduleName ? ` - ${item.moduleName}` : ""}</p>
                {item.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.tags.map((tag) => <span key={tag} className="rounded-full bg-blue-50 px-2 py-1 text-xs text-brand">{tag}</span>)}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleBookmark(item._id)}
                  className={`rounded-lg border p-2 ${item.bookmarked ? "border-brand bg-blue-50 text-brand" : "border-slate-200 text-slate-500"}`}
                  title="Bookmark interview question"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
                <button
                  onClick={() => markPracticed(item._id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${item.practiced ? "bg-mint text-white" : "bg-brand text-white"}`}
                >
                  {item.practiced ? <CheckCircle2 className="h-4 w-4" /> : <MessageSquareText className="h-4 w-4" />}
                  {item.practiced ? "Practiced" : "Mark Practiced"}
                </button>
              </div>
            </div>
          </article>
        )) : (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">Interview questions will appear here.</div>
        )}
      </section>
    </div>
  );
}
