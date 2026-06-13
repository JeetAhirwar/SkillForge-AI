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
import WrongQuestions from "./pages/WrongQuestions";
import Bookmarks from "./pages/Bookmarks";
import InterviewPractice from "./pages/InterviewPractice";
import TeacherDashboard from "./pages/TeacherDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import InstituteDashboard from "./pages/InstituteDashboard";
import AssignedQuizzes from "./pages/AssignedQuizzes";
import AiGeneratorPage from "./pages/AiGeneratorPage";
import Certificates from "./pages/Certificates";
import CertificateDetail from "./pages/CertificateDetail";
import VerifyCertificate from "./pages/VerifyCertificate";
import Notifications from "./pages/Notifications";
import Leaderboard from "./pages/Leaderboard";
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
        <Route path="/bookmarks" element={<Bookmarks />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/certificates" element={<ProtectedRoute roles={["student"]}><Certificates /></ProtectedRoute>} />
        <Route path="/certificates/:id" element={<ProtectedRoute roles={["student"]}><CertificateDetail /></ProtectedRoute>} />
        <Route path="/interview-practice" element={<InterviewPractice />} />
        <Route path="/teacher/dashboard" element={<ProtectedRoute roles={["teacher", "admin"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/institute/dashboard" element={<ProtectedRoute roles={["institute", "admin", "teacher"]}><InstituteDashboard /></ProtectedRoute>} />
        <Route path="/ai-generator" element={<ProtectedRoute roles={["teacher", "admin", "institute"]}><AiGeneratorPage /></ProtectedRoute>} />
        <Route path="/assigned-quizzes" element={<ProtectedRoute roles={["student"]}><AssignedQuizzes /></ProtectedRoute>} />
        <Route path="/quizzes" element={<Navigate to="/quiz-bank" replace />} />
        <Route path="/quizzes/:id" element={<Navigate to="/quiz-bank" replace />} />
        <Route path="/question-bank" element={<ProtectedRoute roles={["teacher", "admin"]}><QuestionBank /></ProtectedRoute>} />
        <Route path="/revision" element={<ProtectedRoute roles={["student"]}><Revision /></ProtectedRoute>} />
        <Route path="/revision/wrong-questions" element={<ProtectedRoute roles={["student"]}><WrongQuestions /></ProtectedRoute>} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="/verify-certificate/:certificateId" element={<VerifyCertificate />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
