import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Database, Network, Server, Shield, TerminalSquare } from "lucide-react";
import { api } from "../api/client";

const iconMap = {
  "Cyber Security": Shield,
  MySQL: Database,
  "MERN Stack": Server,
  Python: TerminalSquare,
  Linux: TerminalSquare,
  "Computer Networking": Network
};

const fallbackSubjects = [
  "Cyber Security",
  "MySQL",
  "MERN Stack",
  "Python",
  "Linux",
  "Computer Networking"
].map((name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), description: "Practice quizzes and revision modules.", available: name === "Cyber Security" }));

export default function QuizBankHome() {
  const [subjects, setSubjects] = useState(fallbackSubjects);

  useEffect(() => {
    api.get("/subjects").then((res) => setSubjects(res.data.subjects)).catch(() => setSubjects(fallbackSubjects));
  }, []);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-ink">Quiz Bank</h1>
        <p className="text-slate-600">Choose a subject, open a course, then start a module-wise quiz.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Subjects</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => {
            const Icon = iconMap[subject.name] || BookOpen;
            const card = (
              <div className={`h-full rounded-lg border p-5 shadow-soft transition ${subject.available ? "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-brand" : "border-slate-200 bg-slate-50"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-ink">{subject.name}</p>
                    <p className="mt-2 text-sm text-slate-500">{subject.description}</p>
                  </div>
                  <div className="rounded-lg bg-blue-50 p-3 text-brand"><Icon className="h-5 w-5" /></div>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{subject.available ? "Available" : "Coming soon"}</p>
                  {subject.available && <ArrowRight className="h-4 w-4 text-brand" />}
                </div>
              </div>
            );
            return (
              subject.available
                ? <Link key={subject.name} to={`/quiz-bank/subject/${subject.slug}`}>{card}</Link>
                : <div key={subject.name}>{card}</div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
