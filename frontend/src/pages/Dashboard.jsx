import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, Flame, Target, Trophy } from "lucide-react";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";
import ProgressBar from "../components/ProgressBar";
import { fallbackDashboard } from "../utils/mockData";

export default function Dashboard() {
  const [data, setData] = useState(fallbackDashboard);

  useEffect(() => {
    api.get("/dashboard/student").then((res) => setData(res.data)).catch(() => setData(fallbackDashboard));
  }, []);

  const chartData = data.recentQuizzes.map((item, index) => ({
    name: item.quiz?.subject || `Quiz ${index + 1}`,
    score: item.accuracy
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Student Dashboard</h1>
        <p className="text-slate-600">Your skill practice, weak areas, revision load, and placement readiness.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Quizzes Attempted" value={data.stats.totalQuizzesAttempted} icon={BookOpen} hint="Completed practice sets" />
        <MetricCard label="Average Score" value={`${data.stats.averageScore}%`} icon={Target} hint="Across all attempts" />
        <MetricCard label="Daily Streak" value={`${data.stats.dailyStreak} days`} icon={Flame} hint={`${data.stats.xp} XP earned`} />
        <MetricCard label="Job Readiness" value={`${data.stats.jobReadinessScore}/100`} icon={Trophy} hint="Accuracy + revision + interview practice" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Recent Performance</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#2563eb" fill="#bfdbfe" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Weakness Analyzer</h2>
          {data.stats.weakSubjects.length ? data.stats.weakSubjects.map((item) => (
            <ProgressBar key={item.subject} label={item.subject} value={item.accuracy} />
          )) : <p className="text-sm text-slate-500">No weak subjects yet. Keep practicing.</p>}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="font-medium text-ink">Recommended Revision</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {data.recommendedTopics.map((topic) => <span key={topic} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{topic}</span>)}
            </div>
          </div>
          <ProgressBar label="Revision Completion" value={data.stats.revisionCompletion} />
        </div>
      </div>
    </div>
  );
}
