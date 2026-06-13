import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bookmark, CheckCircle2, FileText, XCircle } from "lucide-react";
import { api } from "../api/client";
import { localQuizzes } from "../utils/mockData";

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(id.startsWith("local") ? localQuizzes.find((q) => q._id === id) || localQuizzes[0] : null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [bookmarked, setBookmarked] = useState({});
  const [loading, setLoading] = useState(!id.startsWith("local"));
  const [error, setError] = useState("");

  useEffect(() => {
    if (id.startsWith("local")) return;
    setLoading(true);
    setError("");
    api
      .get(`/quizzes/${id}`)
      .then((res) => setQuiz(res.data.quiz))
      .catch((err) => setError(err.response?.data?.message || "Quiz could not be loaded. Please try again."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    api.get("/bookmarks").then((res) => {
      const saved = {};
      res.data.bookmarks?.forEach((bookmark) => {
        if (bookmark.question?._id) saved[bookmark.question._id] = true;
      });
      setBookmarked(saved);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!quiz) return;
    setTimeLeft((quiz.durationMinutes || 15) * 60);
  }, [quiz]);

  useEffect(() => {
    if (result || timeLeft <= 0) return undefined;
    const timer = setInterval(() => setTimeLeft((value) => Math.max(value - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, [result, timeLeft]);

  const localResult = useMemo(() => {
    if (!quiz?.questions?.length) return { accuracy: 0, rows: [] };
    const rows = quiz.questions.map((q) => ({ question: q, selectedOption: answers[q._id], isCorrect: answers[q._id] === q.correctOption }));
    const correct = rows.filter((r) => r.isCorrect).length;
    return { accuracy: Math.round((correct / rows.length) * 100), rows };
  }, [answers, quiz]);

  const submit = async () => {
    const payload = { answers: Object.entries(answers).map(([question, selectedOption]) => ({ question, selectedOption })) };
    if (id.startsWith("local")) return setResult(localResult);
    try {
      const { data } = await api.post("/attempts", { quizId: id, ...payload });
      navigate(`/quiz/${data.attempt._id}/review`);
    } catch (err) {
      setError(err.response?.data?.message || "Quiz submission failed. Please try again.");
    }
  };

  const toggleBookmark = async (question) => {
    const questionId = question._id || question.bankId;
    if (!questionId) return;
    try {
      if (bookmarked[questionId]) {
        await api.delete(`/bookmarks/${questionId}`);
        setBookmarked((items) => ({ ...items, [questionId]: false }));
      } else {
        await api.post("/bookmarks", { questionId });
        setBookmarked((items) => ({ ...items, [questionId]: true }));
      }
    } catch {
      setBookmarked((items) => ({ ...items, [questionId]: Boolean(items[questionId]) }));
    }
  };

  if (loading) {
    return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft text-slate-600">Loading quiz...</div>;
  }

  if (error && !quiz) {
    return (
      <div className="space-y-4 rounded-lg border border-rose-200 bg-white p-5 shadow-soft">
        <p className="font-semibold text-rose-700">{error}</p>
        <button onClick={() => navigate("/quiz-bank")} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Back to Quiz Bank</button>
      </div>
    );
  }

  if (!quiz) {
    return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft text-slate-600">Quiz not found.</div>;
  }

  if (result) {
    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Instant Result</p>
          <h1 className="text-3xl font-bold text-ink">{result.accuracy}% score</h1>
          {result.accuracy >= 80 && <button className="mt-4 rounded-lg bg-mint px-4 py-2 font-semibold text-white">Download Certificate Placeholder</button>}
        </div>
        {result.rows.map(({ question, selectedOption, isCorrect }) => (
          <div key={question._id} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex gap-3">
              {isCorrect ? <CheckCircle2 className="h-5 w-5 text-mint" /> : <XCircle className="h-5 w-5 text-coral" />}
              <div>
                <h2 className="font-semibold text-ink">{question.questionText}</h2>
                <p className="mt-2 text-sm text-slate-600">Your answer: {question.options[selectedOption] || "Not answered"}</p>
                <p className="text-sm text-slate-600">Correct answer: {question.options[question.correctOption]}</p>
                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{question.explanation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">{quiz.title}</h1>
          <p className="text-slate-600">{quiz.durationMinutes} minute timer-based quiz</p>
        </div>
        <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-brand">
          {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
        </div>
      </div>
      {quiz.caseStudyText && (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-5 shadow-soft">
          <div className="mb-3 flex items-center gap-2 text-amber-800">
            <FileText className="h-5 w-5" />
            <h2 className="font-semibold">{quiz.caseStudyTitle || "Case Study"}</h2>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-lg border border-amber-100 bg-white p-4 text-sm leading-6 text-slate-700">
            {quiz.caseStudyText}
          </div>
        </section>
      )}
      {quiz.questions.map((question, index) => (
        <div key={question._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">Question {index + 1}</p>
              <h2 className="mt-1 font-semibold text-ink">{question.questionText}</h2>
            </div>
            <button
              type="button"
              onClick={() => toggleBookmark(question)}
              className={`rounded-lg border p-2 ${bookmarked[question._id] ? "border-brand bg-blue-50 text-brand" : "border-slate-200 text-slate-500"}`}
              title="Bookmark question"
            >
              <Bookmark className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-2">
            {question.options.map((option, optionIndex) => (
              <button
                key={option}
                className={`rounded-lg border px-3 py-2 text-left ${answers[question._id] === optionIndex ? "border-brand bg-blue-50" : "border-slate-200 bg-white"}`}
                onClick={() => setAnswers({ ...answers, [question._id]: optionIndex })}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ))}
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">{error}</div>}
      <button onClick={submit} className="rounded-lg bg-brand px-5 py-2 font-semibold text-white">Submit Quiz</button>
    </div>
  );
}
