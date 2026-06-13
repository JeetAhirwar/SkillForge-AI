import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";
import ProgressBar from "../components/ProgressBar";

const emptyBatch = {
  name: "",
  subject: "Cyber Security",
  courseCode: "CSIT802",
  courseTitle: "Cloud Infrastructure and Services"
};

const emptyAssignment = {
  batch: "",
  quiz: "",
  dueDate: "",
  timerMinutes: 15,
  passingScore: 60
};

export default function InstituteDashboard() {
  const [data, setData] = useState({ stats: {}, batches: [], assignments: [], availableStudents: [], availableTeachers: [], availableQuizzes: [], weakModules: [], recentActivity: [] });
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchDetails, setBatchDetails] = useState(null);
  const [batchAnalytics, setBatchAnalytics] = useState(null);
  const [batchForm, setBatchForm] = useState(emptyBatch);
  const [assignmentForm, setAssignmentForm] = useState(emptyAssignment);
  const [editingBatchId, setEditingBatchId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [message, setMessage] = useState("");

  const load = () => api.get("/institute/dashboard").then((res) => {
    setData(res.data);
    if (!selectedBatchId && res.data.batches?.[0]?._id) setSelectedBatchId(res.data.batches[0]._id);
  }).catch(() => {});

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selectedBatchId) return;
    api.get(`/institute/batches/${selectedBatchId}/analytics`).then((res) => {
      setBatchDetails(res.data.batch);
      setBatchAnalytics(res.data.analytics);
    }).catch(() => {
      setBatchDetails(null);
      setBatchAnalytics(null);
    });
  }, [selectedBatchId]);

  const chartData = useMemo(() => batchAnalytics?.assignments?.map((assignment) => ({
    name: assignment.quiz?.moduleName || assignment.quiz?.title || "Quiz",
    completion: assignment.completionPercent,
    score: assignment.averageScore
  })) || [], [batchAnalytics]);

  const saveBatch = async (event) => {
    event.preventDefault();
    if (editingBatchId) {
      await api.put(`/institute/batches/${editingBatchId}`, batchForm);
      setMessage("Batch updated");
    } else {
      await api.post("/institute/batches", batchForm);
      setMessage("Batch created");
    }
    setBatchForm(emptyBatch);
    setEditingBatchId("");
    load();
  };

  const editBatch = (batch) => {
    setEditingBatchId(batch._id);
    setBatchForm({
      name: batch.name || "",
      subject: batch.subject || "Cyber Security",
      courseCode: batch.courseCode || "CSIT802",
      courseTitle: batch.courseTitle || "Cloud Infrastructure and Services"
    });
  };

  const addStudent = async (studentId) => {
    if (!selectedBatchId || !studentId) return;
    await api.post(`/institute/batches/${selectedBatchId}/students`, { students: [studentId] });
    setMessage("Student added to batch");
    load();
    setSelectedBatchId(selectedBatchId);
  };

  const addTeacher = async (teacherId) => {
    if (!selectedBatchId || !teacherId) return;
    await api.post(`/institute/batches/${selectedBatchId}/teachers`, { teachers: [teacherId] });
    setMessage("Teacher added to batch");
    load();
    setSelectedBatchId(selectedBatchId);
  };

  const assignQuiz = async (event) => {
    event.preventDefault();
    await api.post("/institute/assignments", {
      ...assignmentForm,
      timerMinutes: Number(assignmentForm.timerMinutes) || 15,
      passingScore: Number(assignmentForm.passingScore) || 60
    });
    setMessage("Quiz assigned to batch");
    setAssignmentForm(emptyAssignment);
    load();
  };

  const deleteBatch = async () => {
    if (!confirmDelete) return;
    await api.delete(`/institute/batches/${confirmDelete._id}`);
    setMessage("Batch deleted");
    setConfirmDelete(null);
    setSelectedBatchId("");
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Institute Dashboard</h1>
        <p className="text-slate-600">Manage batches, assign quizzes, and track college-level progress.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Students" value={data.stats.totalStudents || 0} />
        <MetricCard label="Teachers" value={data.stats.totalTeachers || 0} />
        <MetricCard label="Batches" value={data.stats.totalBatches || 0} />
        <MetricCard label="Assigned Quizzes" value={data.stats.assignedQuizzes || 0} hint={`${data.stats.batchAverageScore || 0}% batch avg`} />
      </div>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">{editingBatchId ? "Edit Batch" : "Create Batch"}</h2>
          <form onSubmit={saveBatch} className="mt-4 grid gap-3">
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Batch name" value={batchForm.name} onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })} />
            <div className="grid gap-3 md:grid-cols-3">
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={batchForm.subject} onChange={(e) => setBatchForm({ ...batchForm, subject: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course code" value={batchForm.courseCode} onChange={(e) => setBatchForm({ ...batchForm, courseCode: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course title" value={batchForm.courseTitle} onChange={(e) => setBatchForm({ ...batchForm, courseTitle: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <button className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-semibold text-white"><Plus className="h-4 w-4" />{editingBatchId ? "Update Batch" : "Create Batch"}</button>
              {editingBatchId && <button type="button" onClick={() => { setEditingBatchId(""); setBatchForm(emptyBatch); }} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Assign Quiz</h2>
          <form onSubmit={assignQuiz} className="mt-4 grid gap-3">
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={assignmentForm.batch} onChange={(e) => setAssignmentForm({ ...assignmentForm, batch: e.target.value })}>
              <option value="">Select batch</option>
              {data.batches.map((batch) => <option key={batch._id} value={batch._id}>{batch.name}</option>)}
            </select>
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={assignmentForm.quiz} onChange={(e) => setAssignmentForm({ ...assignmentForm, quiz: e.target.value })}>
              <option value="">Select quiz</option>
              {data.availableQuizzes.map((quiz) => <option key={quiz._id} value={quiz._id}>{quiz.courseCode} - {quiz.moduleName || quiz.title}</option>)}
            </select>
            <div className="grid gap-3 md:grid-cols-3">
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="date" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" placeholder="Timer" value={assignmentForm.timerMinutes} onChange={(e) => setAssignmentForm({ ...assignmentForm, timerMinutes: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" placeholder="Passing score" value={assignmentForm.passingScore} onChange={(e) => setAssignmentForm({ ...assignmentForm, passingScore: e.target.value })} />
            </div>
            <button className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Assign Quiz</button>
          </form>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Batches</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.batches.map((batch) => (
            <article key={batch._id} className={`rounded-lg border p-4 ${selectedBatchId === batch._id ? "border-brand bg-blue-50" : "border-slate-200 bg-white"}`}>
              <button onClick={() => setSelectedBatchId(batch._id)} className="w-full text-left">
                <p className="font-semibold text-ink">{batch.name}</p>
                <p className="mt-1 text-sm text-slate-600">{batch.courseCode || batch.subject} - {batch.studentCount} students - {batch.teacherCount} teachers</p>
              </button>
              <div className="mt-4 flex gap-2">
                <button onClick={() => editBatch(batch)} className="rounded-lg border border-slate-200 p-2 text-slate-600"><Edit3 className="h-4 w-4" /></button>
                <button onClick={() => setConfirmDelete(batch)} className="rounded-lg border border-slate-200 p-2 text-coral"><Trash2 className="h-4 w-4" /></button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedBatchId && (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="font-semibold text-ink">{batchDetails?.name || "Selected Batch"} Analytics</h2>
              <p className="text-sm text-slate-500">Progress, quiz completion, average score, weak topics, and performers.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(e) => addStudent(e.target.value)} defaultValue="">
                <option value="">Add student</option>
                {data.availableStudents.map((student) => <option key={student._id} value={student._id}>{student.name}</option>)}
              </select>
              <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(e) => addTeacher(e.target.value)} defaultValue="">
                <option value="">Add teacher</option>
                {data.availableTeachers.map((teacher) => <option key={teacher._id} value={teacher._id}>{teacher.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <MetricCard label="Batch Progress" value={`${batchAnalytics?.batchProgress || 0}%`} />
            <MetricCard label="Average Score" value={`${batchAnalytics?.averageScore || 0}%`} />
            <MetricCard label="Assignments" value={batchAnalytics?.assignments?.length || 0} />
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
            <div className="h-72 rounded-lg border border-slate-200 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="completion" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="score" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-ink">Weak Topics</h3>
              {batchAnalytics?.weakTopics?.length ? batchAnalytics.weakTopics.map((topic) => (
                <ProgressBar key={topic.topic} label={topic.topic} value={topic.accuracy} />
              )) : <p className="text-sm text-slate-500">No weak topics yet.</p>}
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-ink">Top Performers</h3>
              <div className="mt-3 space-y-2">
                {batchAnalytics?.topPerformers?.map((item) => <p key={item.student?._id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">{item.student?.name} - {item.averageScore}%</p>)}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-ink">Low Performers</h3>
              <div className="mt-3 space-y-2">
                {batchAnalytics?.lowPerformers?.map((item) => <p key={item.student?._id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">{item.student?.name} - {item.averageScore}%</p>)}
              </div>
            </div>
          </div>
        </section>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Delete batch</h2>
            <p className="mt-2 text-sm text-slate-600">Delete {confirmDelete.name}? Assignments for this batch will also be removed.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
              <button onClick={deleteBatch} className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
