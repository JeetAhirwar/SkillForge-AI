import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Edit3, Search, ShieldCheck, Trash2, UserX } from "lucide-react";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState({ stats: {}, recentActivity: [] });
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [userFilters, setUserFilters] = useState({ search: "", role: "" });
  const [quizFilters, setQuizFilters] = useState({ subject: "", courseCode: "", status: "" });
  const [questionFilters, setQuestionFilters] = useState({ subject: "", courseCode: "", topic: "", search: "" });
  const [confirmAction, setConfirmAction] = useState(null);
  const [message, setMessage] = useState("");

  const loadDashboard = () => api.get("/admin/dashboard").then((res) => setDashboard(res.data)).catch(() => {});

  const loadUsers = () => {
    const params = new URLSearchParams(Object.entries(userFilters).filter(([, value]) => value));
    return api.get(`/admin/users?${params}`).then((res) => setUsers(res.data.users)).catch(() => setUsers([]));
  };

  const loadQuizzes = () => {
    const params = new URLSearchParams(Object.entries(quizFilters).filter(([, value]) => value));
    return api.get(`/admin/quizzes?${params}`).then((res) => setQuizzes(res.data.quizzes)).catch(() => setQuizzes([]));
  };

  const loadQuestions = () => {
    const params = new URLSearchParams(Object.entries({ ...questionFilters, limit: "100" }).filter(([, value]) => value));
    return api.get(`/admin/questions?${params}`).then((res) => setQuestions(res.data.questions)).catch(() => setQuestions([]));
  };

  const loadAll = () => {
    loadDashboard();
    loadUsers();
    loadQuizzes();
    loadQuestions();
  };

  useEffect(() => { loadAll(); }, []);

  const courseRows = useMemo(() => {
    const map = new Map();
    quizzes.forEach((quiz) => {
      const key = quiz.courseCode || quiz.subject || "General";
      const row = map.get(key) || { key, subject: quiz.subjectArea || quiz.subject, modules: new Set(), quizzes: 0 };
      row.modules.add(quiz.moduleName || "General");
      row.quizzes += 1;
      map.set(key, row);
    });
    return [...map.values()].map((row) => ({ ...row, moduleCount: row.modules.size }));
  }, [quizzes]);

  const updateRole = async (user, role) => {
    await api.patch(`/admin/users/${user._id}/role`, { role });
    setMessage("User role updated");
    loadUsers();
  };

  const toggleStatus = async (user) => {
    await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive });
    setMessage(user.isActive ? "User deactivated" : "User activated");
    loadUsers();
    loadDashboard();
  };

  const approveTeacher = async (user) => {
    await api.patch(`/admin/users/${user._id}/status`, { isApproved: true });
    setMessage("Teacher approved");
    loadUsers();
  };

  const disableQuiz = async (quiz) => {
    await api.put(`/teacher/quizzes/${quiz._id}`, { isPublished: !quiz.isPublished });
    setMessage(quiz.isPublished ? "Quiz disabled" : "Quiz enabled");
    loadQuizzes();
    loadDashboard();
  };

  const archiveQuestion = async (question) => {
    await api.delete(`/teacher/questions/${question._id}`);
    setMessage("Question removed from active bank");
    loadQuestions();
    loadDashboard();
  };

  const runConfirm = async () => {
    if (!confirmAction) return;
    await confirmAction.action();
    setConfirmAction(null);
  };

  const deleteUser = (user) => {
    setConfirmAction({
      title: "Delete user",
      body: `Delete ${user.name}? This cannot be undone.`,
      action: async () => {
        await api.delete(`/admin/users/${user._id}`);
        setMessage("User deleted");
        loadUsers();
        loadDashboard();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Admin Dashboard</h1>
        <p className="text-slate-600">Manage users, monitor platform activity, and oversee quizzes and questions.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Users" value={dashboard.stats.totalUsers || 0} hint={`${dashboard.stats.activeUsers || 0} active`} />
        <MetricCard label="Students" value={dashboard.stats.totalStudents || 0} hint="Learner accounts" />
        <MetricCard label="Teachers" value={dashboard.stats.totalTeachers || 0} hint="Trainer accounts" />
        <MetricCard label="Platform Avg Score" value={`${dashboard.stats.platformAverageScore || 0}%`} hint={`${dashboard.stats.totalAttempts || 0} attempts`} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Total Quizzes" value={dashboard.stats.totalQuizzes || 0} />
        <MetricCard label="Total Questions" value={dashboard.stats.totalQuestions || 0} />
        <MetricCard label="Total Attempts" value={dashboard.stats.totalAttempts || 0} />
      </div>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Recent Activity</h2>
        <div className="mt-4 grid gap-2">
          {dashboard.recentActivity?.map((item, index) => (
            <div key={`${item.type}-${index}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span>{item.label}</span>
              <span className="text-slate-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-semibold text-ink">User Management</h2>
          <div className="flex flex-wrap gap-2">
            <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Search users" value={userFilters.search} onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value })} />
            <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={userFilters.role} onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}>
              <option value="">All roles</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
              <option value="institute">Institute</option>
            </select>
            <button onClick={loadUsers} className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white"><Search className="h-4 w-4" />Filter</button>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500"><tr><th className="py-2">User</th><th>Role</th><th>Status</th><th>Approval</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-slate-100">
                  <td className="py-3"><p className="font-medium text-ink">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></td>
                  <td>
                    <select className="rounded-lg border border-slate-300 px-2 py-1" value={user.role} onChange={(e) => updateRole(user, e.target.value)}>
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                      <option value="institute">institute</option>
                    </select>
                  </td>
                  <td><span className={user.isActive ? "font-semibold text-mint" : "font-semibold text-coral"}>{user.isActive ? "Active" : "Inactive"}</span></td>
                  <td>{user.role === "teacher" ? (user.isApproved ? "Approved" : "Pending") : "-"}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {user.role === "teacher" && !user.isApproved && <button onClick={() => approveTeacher(user)} className="rounded-lg border border-slate-200 p-2 text-mint" title="Approve teacher"><CheckCircle2 className="h-4 w-4" /></button>}
                      <button onClick={() => toggleStatus(user)} className="rounded-lg border border-slate-200 p-2 text-slate-600" title="Activate/deactivate"><UserX className="h-4 w-4" /></button>
                      <button onClick={() => deleteUser(user)} className="rounded-lg border border-slate-200 p-2 text-coral" title="Delete user"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-semibold text-ink">Quiz Oversight</h2>
            <div className="flex flex-wrap gap-2">
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Subject" value={quizFilters.subject} onChange={(e) => setQuizFilters({ ...quizFilters, subject: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Course" value={quizFilters.courseCode} onChange={(e) => setQuizFilters({ ...quizFilters, courseCode: e.target.value })} />
              <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={quizFilters.status} onChange={(e) => setQuizFilters({ ...quizFilters, status: e.target.value })}>
                <option value="">All</option>
                <option value="published">Published</option>
                <option value="disabled">Disabled</option>
              </select>
              <button onClick={loadQuizzes} className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white">Filter</button>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{quiz.title}</p>
                    <p className="text-sm text-slate-500">{quiz.courseCode || quiz.subject} - {quiz.moduleName || "General"} - {quiz.questionCount} questions</p>
                    <p className="mt-1 text-sm text-slate-500">{quiz.attempts} attempts - {quiz.averageScore}% avg</p>
                  </div>
                  <button onClick={() => disableQuiz(quiz)} className={`rounded-lg px-3 py-2 text-sm font-semibold ${quiz.isPublished ? "bg-coral text-white" : "bg-mint text-white"}`}>
                    {quiz.isPublished ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Subjects / Courses / Modules</h2>
          <div className="mt-4 space-y-3">
            {courseRows.map((row) => (
              <div key={row.key} className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold text-ink">{row.key}</p>
                <p className="text-sm text-slate-500">{row.subject} - {row.quizzes} quizzes - {row.moduleCount} modules</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-semibold text-ink">Question Oversight</h2>
          <div className="flex flex-wrap gap-2">
            <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Search" value={questionFilters.search} onChange={(e) => setQuestionFilters({ ...questionFilters, search: e.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Subject" value={questionFilters.subject} onChange={(e) => setQuestionFilters({ ...questionFilters, subject: e.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Course" value={questionFilters.courseCode} onChange={(e) => setQuestionFilters({ ...questionFilters, courseCode: e.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Topic" value={questionFilters.topic} onChange={(e) => setQuestionFilters({ ...questionFilters, topic: e.target.value })} />
            <button onClick={loadQuestions} className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white">Filter</button>
          </div>
        </div>
        <div className="mt-4 grid gap-3">
          {questions.map((question) => (
            <article key={question._id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-brand">{question.courseCode || question.subject} - {question.topic} - {question.difficulty}</p>
                  <h3 className="mt-1 font-semibold text-ink">{question.questionText}</h3>
                  <p className="mt-2 text-sm text-slate-500">Answer: {question.correctAnswer}</p>
                  {question.duplicateHash && <p className="mt-1 text-xs text-slate-400">Duplicate hash: {question.duplicateHash}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setMessage("Use Teacher > Questions to edit full question details.")} className="rounded-lg border border-slate-200 p-2 text-slate-600" title="Edit question"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => setConfirmAction({ title: "Remove question", body: "Remove this question from active question bank?", action: () => archiveQuestion(question) })} className="rounded-lg border border-slate-200 p-2 text-coral" title="Remove duplicate/problem question"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2 text-coral"><ShieldCheck className="h-5 w-5" /><h2 className="text-lg font-semibold">{confirmAction.title}</h2></div>
            <p className="mt-3 text-sm text-slate-600">{confirmAction.body}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmAction(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
              <button onClick={runConfirm} className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
