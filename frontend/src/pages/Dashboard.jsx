import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, CheckCircle2, Flame, Target, TrendingUp, Trophy, XCircle } from "lucide-react";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";
import ProgressBar from "../components/ProgressBar";
import { fallbackDashboard } from "../utils/mockData";

export default function Dashboard() {
  const [data, setData] = useState(fallbackDashboard);
  const [analytics, setAnalytics] = useState(null);
  const [progress, setProgress] = useState({ subjects: [], courses: [] });
  const [readiness, setReadiness] = useState(null);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    api.get("/dashboard/student").then((res) => setData(res.data)).catch(() => setData(fallbackDashboard));
    api.get("/analytics/dashboard").then((res) => setAnalytics(res.data.analytics)).catch(() => setAnalytics(null));
    api.get("/progress").then((res) => setProgress({ subjects: res.data.subjects, courses: res.data.courses })).catch(() => setProgress({ subjects: [], courses: [] }));
    api.get("/readiness").then((res) => setReadiness(res.data.readiness)).catch(() => setReadiness(null));
    api.get("/activity?limit=8").then((res) => setActivity(res.data.activity || [])).catch(() => setActivity([]));
  }, []);

  const overview = analytics?.overview || {
    totalQuizzesAttempted: data.stats.totalQuizzesAttempted,
    totalQuestionsAnswered: 0,
    averageScore: data.stats.averageScore,
    highestScore: 0,
    lowestScore: 0,
    totalCorrectAnswers: 0,
    totalIncorrectAnswers: 0,
    revisionPendingCount: data.todayRevision?.length || 0,
    revisionCompletedCount: 0,
    currentStreak: data.stats.dailyStreak,
    longestStreak: data.stats.dailyStreak
  };

  const chartData = analytics?.charts?.scoreTrend?.length ? analytics.charts.scoreTrend : data.recentQuizzes.map((item, index) => ({
    name: item.quiz?.subject || `Quiz ${index + 1}`,
    score: item.accuracy
  }));
  const revisionChart = analytics?.charts?.revisionCompletion || [];
  const subjectAccuracy = analytics?.charts?.subjectAccuracy || [];
  const weeklyActivity = analytics?.charts?.weeklyActivity || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Student Dashboard</h1>
        <p className="text-slate-600">Your skill practice, weak areas, revision load, and placement readiness.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Quizzes Attempted" value={overview.totalQuizzesAttempted} icon={BookOpen} hint={`${overview.totalQuestionsAnswered} questions answered`} />
        <MetricCard label="Average Score" value={`${overview.averageScore}%`} icon={Target} hint={`High ${overview.highestScore}% / Low ${overview.lowestScore}%`} />
        <MetricCard label="Current Streak" value={`${overview.currentStreak} days`} icon={Flame} hint={`Longest streak ${overview.longestStreak} days`} />
        <MetricCard label="Placement Readiness" value={`${readiness?.overallScore ?? data.stats.jobReadinessScore}/100`} icon={Trophy} hint="Quiz + revision + interview practice" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Correct Answers" value={overview.totalCorrectAnswers} icon={CheckCircle2} hint="Across submitted quizzes" />
        <MetricCard label="Incorrect Answers" value={overview.totalIncorrectAnswers} icon={XCircle} hint="Added to revision when wrong" />
        <MetricCard label="Revision Pending" value={overview.revisionPendingCount} icon={TrendingUp} hint="Open revision items" />
        <MetricCard label="Revision Completed" value={overview.revisionCompletedCount} icon={CheckCircle2} hint="Fully completed items" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft xl:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-brand">Placement Readiness Score</p>
              <h2 className="mt-1 text-3xl font-bold text-ink">{readiness?.overallScore ?? data.stats.jobReadinessScore}/100</h2>
              <p className="mt-1 text-sm text-slate-500">Weighted across quiz accuracy, completion, revision, practice, and interview preparation.</p>
            </div>
            <div className="rounded-lg bg-blue-50 px-4 py-3 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">Interview</p>
              <p className="text-xl font-bold text-ink">{readiness?.breakdown?.interviewPracticeCompletion ?? 0}%</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {readiness && Object.entries(readiness.breakdown).map(([key, value]) => (
              <ProgressBar
                key={key}
                label={`${key.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase())} (${readiness.weights[key]}%)`}
                value={value}
              />
            ))}
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {readiness?.courseWise?.map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm text-slate-600">{item.label}</p>
                <p className="mt-1 text-xl font-bold text-ink">{item.score}%</p>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <h3 className="font-semibold text-ink">Improvement Suggestions</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {(readiness?.suggestions || ["Complete interview practice"]).map((suggestion) => (
                <span key={suggestion} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{suggestion}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Quiz Scores Trend</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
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
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft xl:col-span-2">
          <h2 className="font-semibold text-ink">Subject-wise Accuracy</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAccuracy}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="accuracy" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Revision Completion Rate</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={revisionChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4}>
                  {revisionChart.map((entry) => <Cell key={entry.name} fill={entry.name === "Completed" ? "#10b981" : "#f97316"} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Subject Progress</h2>
          <div className="mt-4 space-y-4">
            {progress.subjects.length ? progress.subjects.map((item) => (
              <ProgressBar key={item._id} label={item.label} value={item.progressPercent} />
            )) : <p className="text-sm text-slate-500">Progress will appear after quiz attempts.</p>}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Weekly Activity</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="attempts" stackId="1" stroke="#2563eb" fill="#bfdbfe" />
                <Area type="monotone" dataKey="revisions" stackId="1" stroke="#10b981" fill="#bbf7d0" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Course Progress</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {progress.courses.length ? progress.courses.map((course) => (
            <div key={course._id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{course.label}</p>
                  <p className="text-sm text-slate-500">Subject/Area: {course.subjectArea}</p>
                </div>
                <span className="text-sm font-semibold text-brand">{course.progressPercent}%</span>
              </div>
              <div className="mt-4 space-y-2">
                {course.modules.map((module) => (
                  <div key={module.quiz} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="text-slate-700">{module.moduleName}</span>
                    <span className={module.passed ? "font-semibold text-mint" : "font-semibold text-amber-600"}>{module.passed ? "Complete" : module.attempted ? "Retry" : "Pending"}</span>
                  </div>
                ))}
              </div>
            </div>
          )) : <p className="text-sm text-slate-500">Course progress will appear after available quizzes load.</p>}
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Activity Timeline</h2>
        <div className="mt-4 space-y-3">
          {activity.length ? activity.map((item) => (
            <div key={item._id} className="flex gap-3 rounded-lg bg-slate-50 p-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-brand" />
              <div>
                <p className="font-semibold text-ink">{item.title}</p>
                <p className="text-sm text-slate-600">{item.message}</p>
                <p className="mt-1 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
            </div>
          )) : <p className="text-sm text-slate-500">Your activity timeline will appear as you practice.</p>}
        </div>
      </div>
    </div>
  );
}
