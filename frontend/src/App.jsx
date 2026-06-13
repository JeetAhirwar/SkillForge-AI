import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import QuizBankHome from "./pages/QuizBankHome";
import SubjectCourses from "./pages/SubjectCourses";
import CourseModules from "./pages/CourseModules";
import QuizAttempt from "./pages/QuizAttempt";
import QuizReview from "./pages/QuizReview";
import Revision from "./pages/Revision";
import QuestionBank from "./pages/QuestionBank";
import Profile from "./pages/Profile";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz-bank" element={<QuizBankHome />} />
        <Route path="/quiz-bank/subject/:subjectSlug" element={<SubjectCourses />} />
        <Route path="/quiz-bank/course/:courseCode" element={<CourseModules />} />
        <Route path="/quiz/:id/start" element={<QuizAttempt />} />
        <Route path="/quiz/:attemptId/review" element={<QuizReview />} />
        <Route path="/quizzes" element={<Navigate to="/quiz-bank" replace />} />
        <Route path="/quizzes/:id" element={<Navigate to="/quiz-bank" replace />} />
        <Route path="/question-bank" element={<ProtectedRoute roles={["teacher", "admin"]}><QuestionBank /></ProtectedRoute>} />
        <Route path="/revision" element={<Revision />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
