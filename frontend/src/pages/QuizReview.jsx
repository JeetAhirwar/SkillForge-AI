import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, FileText, XCircle } from "lucide-react";
import { api } from "../api/client";

export default function QuizReview() {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get(`/attempts/${attemptId}/review`)
      .then((res) => setAttempt(res.data.attempt))
      .catch((err) => {
        setAttempt(null);
        setError(err.response?.data?.message || "Review could not be loaded.");
      })
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">Loading review...</div>;
  if (error) return <div className="rounded-lg border border-rose-200 bg-white p-5 text-rose-700 shadow-soft">{error}</div>;
  if (!attempt) return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">Review not found.</div>;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <p className="text-sm text-slate-500">Quiz Review</p>
        <h1 className="text-2xl font-bold text-ink">{attempt.quiz?.title}</h1>
        <p className="mt-2 text-3xl font-bold text-brand">{attempt.accuracy}% score</p>
        <p className="text-sm text-slate-600">{attempt.correctAnswers} of {attempt.totalQuestions} correct</p>
      </div>

      {attempt.quiz?.caseStudyText && (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-5 shadow-soft">
          <div className="mb-3 flex items-center gap-2 text-amber-800">
            <FileText className="h-5 w-5" />
            <h2 className="font-semibold">{attempt.quiz.caseStudyTitle || "Case Study"}</h2>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-lg border border-amber-100 bg-white p-4 text-sm leading-6 text-slate-700">
            {attempt.quiz.caseStudyText}
          </div>
        </section>
      )}

      {attempt.answers.map(({ question, selectedOption, isCorrect }) => (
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
      <Link to="/revision" className="inline-flex rounded-lg bg-brand px-4 py-2 font-semibold text-white">Go to Revision</Link>
    </div>
  );
}
