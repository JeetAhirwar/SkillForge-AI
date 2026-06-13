import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import MetricCard from "../components/MetricCard";

const emptyQuiz = {
  title: "",
  description: "",
  topLevelCategory: "Cyber Security",
  subject: "Cloud Computing",
  subjectArea: "Cloud Computing",
  courseCode: "CSIT802",
  courseTitle: "Cloud Infrastructure and Services",
  moduleName: "",
  difficulty: "Intermediate",
  durationMinutes: 15
};

const emptyQuestion = {
  subject: "Cloud Computing",
  topic: "",
  topLevelCategory: "Cyber Security",
  subjectArea: "Cloud Computing",
  courseCode: "CSIT802",
  courseTitle: "Cloud Infrastructure and Services",
  moduleName: "",
  difficulty: "Intermediate",
  questionText: "",
  options: "Option A|Option B|Option C|Option D",
  correctAnswer: "",
  explanation: "",
  tags: "",
  quiz: ""
};

export default function TeacherDashboard() {
  const [data, setData] = useState({ stats: {}, weakTopics: [], recentAttempts: [], quizzes: [], questions: [] });
  const [quizForm, setQuizForm] = useState(emptyQuiz);
  const [questionForm, setQuestionForm] = useState(emptyQuestion);
  const [editingQuizId, setEditingQuizId] = useState("");
  const [editingQuestionId, setEditingQuestionId] = useState("");
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const quizOptions = useMemo(() => data.quizzes || [], [data.quizzes]);

  const load = () =>
    api.get("/teacher/dashboard")
      .then((res) => setData(res.data))
      .catch(() => setData({ stats: {}, weakTopics: [], recentAttempts: [], quizzes: [], questions: [] }));

  useEffect(() => { load(); }, []);

  const saveQuiz = async (event) => {
    event.preventDefault();
    const payload = {
      ...quizForm,
      durationMinutes: Number(quizForm.durationMinutes) || 15,
      topics: [quizForm.moduleName || quizForm.subject]
    };
    if (editingQuizId) {
      await api.put(`/teacher/quizzes/${editingQuizId}`, payload);
      setMessage("Quiz updated");
    } else {
      await api.post("/teacher/quizzes", payload);
      setMessage("Quiz created");
    }
    setEditingQuizId("");
    setQuizForm(emptyQuiz);
    load();
  };

  const saveQuestion = async (event) => {
    event.preventDefault();
    const payload = {
      ...questionForm,
      options: questionForm.options.split("|").map((item) => item.trim()).filter(Boolean),
      tags: questionForm.tags.split("|").map((item) => item.trim()).filter(Boolean),
      quiz: questionForm.quiz || undefined
    };
    if (editingQuestionId) {
      await api.put(`/teacher/questions/${editingQuestionId}`, payload);
      setMessage("Question updated");
    } else {
      await api.post("/teacher/questions", payload);
      setMessage("Question created");
    }
    setEditingQuestionId("");
    setQuestionForm(emptyQuestion);
    load();
  };

  const editQuiz = (quiz) => {
    setEditingQuizId(quiz._id);
    setQuizForm({
      title: quiz.title || "",
      description: quiz.description || "",
      topLevelCategory: quiz.topLevelCategory || "Cyber Security",
      subject: quiz.subject || "Cloud Computing",
      subjectArea: quiz.subjectArea || quiz.subject || "Cloud Computing",
      courseCode: quiz.courseCode || "",
      courseTitle: quiz.courseTitle || "",
      moduleName: quiz.moduleName || "",
      difficulty: quiz.difficulty || "Intermediate",
      durationMinutes: quiz.durationMinutes || 15
    });
  };

  const editQuestion = (question) => {
    setEditingQuestionId(question._id);
    setQuestionForm({
      subject: question.subject || "Cloud Computing",
      topic: question.topic || "",
      topLevelCategory: question.topLevelCategory || "Cyber Security",
      subjectArea: question.subjectArea || question.subject || "Cloud Computing",
      courseCode: question.courseCode || "",
      courseTitle: question.courseTitle || "",
      moduleName: question.moduleName || "",
      difficulty: question.difficulty || "Intermediate",
      questionText: question.questionText || "",
      options: question.options?.join("|") || "",
      correctAnswer: question.correctAnswer || "",
      explanation: question.explanation || "",
      tags: question.tags?.join("|") || "",
      quiz: question.quiz || ""
    });
  };

  const deleteItem = async () => {
    if (!confirmDelete) return;
    const endpoint = confirmDelete.type === "quiz" ? "quizzes" : "questions";
    await api.delete(`/teacher/${endpoint}/${confirmDelete.id}`);
    setMessage(`${confirmDelete.type === "quiz" ? "Quiz" : "Question"} deleted`);
    setConfirmDelete(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Teacher Dashboard</h1>
        <p className="text-slate-600">Create quizzes, manage questions, and review student performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Quizzes Created" value={data.stats.totalQuizzesCreated || 0} hint="Teacher-owned quizzes" />
        <MetricCard label="Questions Managed" value={data.stats.totalQuestionsManaged || 0} hint="Active question records" />
        <MetricCard label="Student Attempts" value={data.stats.studentAttempts || 0} hint="Submitted attempts" />
        <MetricCard label="Average Class Score" value={`${data.stats.averageClassScore || 0}%`} hint="Across managed quizzes" />
      </div>

      {message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-brand">{message}</p>}

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">{editingQuizId ? "Edit Quiz" : "Create Quiz"}</h2>
          <form onSubmit={saveQuiz} className="mt-4 grid gap-3">
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Quiz title" value={quizForm.title} onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} />
            <textarea className="min-h-20 rounded-lg border border-slate-300 p-3" placeholder="Description" value={quizForm.description} onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })} />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={quizForm.subject} onChange={(e) => setQuizForm({ ...quizForm, subject: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course code" value={quizForm.courseCode} onChange={(e) => setQuizForm({ ...quizForm, courseCode: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Module" value={quizForm.moduleName} onChange={(e) => setQuizForm({ ...quizForm, moduleName: e.target.value })} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Timer minutes" type="number" value={quizForm.durationMinutes} onChange={(e) => setQuizForm({ ...quizForm, durationMinutes: e.target.value })} />
              <select className="rounded-lg border border-slate-300 px-3 py-2" value={quizForm.difficulty} onChange={(e) => setQuizForm({ ...quizForm, difficulty: e.target.value })}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Top-level category" value={quizForm.topLevelCategory} onChange={(e) => setQuizForm({ ...quizForm, topLevelCategory: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <button className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-semibold text-white"><Plus className="h-4 w-4" />{editingQuizId ? "Update Quiz" : "Create Quiz"}</button>
              {editingQuizId && <button type="button" onClick={() => { setEditingQuizId(""); setQuizForm(emptyQuiz); }} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Weak Topics</h2>
          <div className="mt-4 space-y-2">
            {data.weakTopics?.length ? data.weakTopics.map((topic) => (
              <div key={topic.topic} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span>{topic.topic}</span>
                <span className="font-semibold text-amber-600">{topic.accuracy}%</span>
              </div>
            )) : <p className="text-sm text-slate-500">Weak topics will appear after students attempt your quizzes.</p>}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">{editingQuestionId ? "Edit Question" : "Add Question"}</h2>
        <form onSubmit={saveQuestion} className="mt-4 grid gap-3">
          <div className="grid gap-3 md:grid-cols-4">
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Subject" value={questionForm.subject} onChange={(e) => setQuestionForm({ ...questionForm, subject: e.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Topic" value={questionForm.topic} onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Course code" value={questionForm.courseCode} onChange={(e) => setQuestionForm({ ...questionForm, courseCode: e.target.value })} />
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={questionForm.quiz} onChange={(e) => setQuestionForm({ ...questionForm, quiz: e.target.value })}>
              <option value="">No quiz link</option>
              {quizOptions.map((quiz) => <option key={quiz._id} value={quiz._id}>{quiz.title}</option>)}
            </select>
          </div>
          <textarea className="min-h-20 rounded-lg border border-slate-300 p-3" placeholder="Question" value={questionForm.questionText} onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })} />
          <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Options separated with |" value={questionForm.options} onChange={(e) => setQuestionForm({ ...questionForm, options: e.target.value })} />
          <div className="grid gap-3 md:grid-cols-3">
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Correct answer text or A/B/C/D" value={questionForm.correctAnswer} onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })} />
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={questionForm.difficulty} onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
            <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Tags separated with |" value={questionForm.tags} onChange={(e) => setQuestionForm({ ...questionForm, tags: e.target.value })} />
          </div>
          <textarea className="min-h-20 rounded-lg border border-slate-300 p-3" placeholder="Explanation" value={questionForm.explanation} onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })} />
          <div className="flex gap-2">
            <button className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-semibold text-white"><Plus className="h-4 w-4" />{editingQuestionId ? "Update Question" : "Add Question"}</button>
            {editingQuestionId && <button type="button" onClick={() => { setEditingQuestionId(""); setQuestionForm(emptyQuestion); }} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700">Cancel</button>}
          </div>
        </form>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Quizzes</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500"><tr><th className="py-2">Title</th><th>Questions</th><th>Timer</th><th>Actions</th></tr></thead>
              <tbody>
                {data.quizzes?.map((quiz) => (
                  <tr key={quiz._id} className="border-t border-slate-100">
                    <td className="py-3 font-medium text-ink">{quiz.title}</td>
                    <td>{quiz.questionCount}</td>
                    <td>{quiz.durationMinutes} min</td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => editQuiz(quiz)} className="rounded-lg border border-slate-200 p-2 text-slate-600"><Edit3 className="h-4 w-4" /></button>
                        <button onClick={() => setConfirmDelete({ type: "quiz", id: quiz._id, label: quiz.title })} className="rounded-lg border border-slate-200 p-2 text-coral"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="font-semibold text-ink">Recent Attempts</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500"><tr><th className="py-2">Student</th><th>Quiz</th><th>Score</th></tr></thead>
              <tbody>
                {data.recentAttempts?.map((attempt) => (
                  <tr key={attempt._id} className="border-t border-slate-100">
                    <td className="py-3">{attempt.student?.name || "Student"}</td>
                    <td>{attempt.quiz?.title}</td>
                    <td className="font-semibold text-brand">{attempt.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-semibold text-ink">Questions</h2>
        <div className="mt-4 grid gap-3">
          {data.questions?.map((question) => (
            <article key={question._id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-brand">{question.courseCode || question.subject} - {question.topic} - {question.difficulty}</p>
                  <h3 className="mt-1 font-semibold text-ink">{question.questionText}</h3>
                  <p className="mt-2 text-sm text-slate-500">Answer: {question.correctAnswer}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editQuestion(question)} className="rounded-lg border border-slate-200 p-2 text-slate-600"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => setConfirmDelete({ type: "question", id: question._id, label: question.questionText })} className="rounded-lg border border-slate-200 p-2 text-coral"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Confirm delete</h2>
            <p className="mt-2 text-sm text-slate-600">This will delete the {confirmDelete.type}: {confirmDelete.label}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
              <button onClick={deleteItem} className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
