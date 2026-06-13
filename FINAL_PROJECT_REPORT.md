# Final Project Report: SkillForge AI

## Project Overview

**SkillForge AI by GhostCode Dynamics** is a full-stack MERN SaaS platform for skill practice, quiz assessment, smart revision, interview preparation, placement readiness, and institute-level student assessment.

Tagline: **Build Skills. Crack Interviews. Get Hired.**

The application is designed for students, teachers/trainers, admins, and institute/college admins. It supports structured question-bank management, module-wise quizzes, analytics, revision scheduling, progress tracking, readiness scoring, certificates, notifications, and gamification.

## Features Completed

- Authentication with JWT and bcrypt password hashing
- Roles: student, teacher, admin, institute
- Protected frontend routes and backend RBAC
- Student dashboard with analytics, progress, revision, activity, XP, and readiness
- Quiz Bank card flow: subject -> course -> module quiz
- CSIT802 module-wise quiz integration
- CSIT802 taxonomy: Cyber Security specialization -> CSIT802 -> Cloud Computing area
- Timer-based quiz attempts
- Backend score calculation
- Result review with correct answers and explanations
- Case-study quiz support
- Smart revision engine for wrong answers
- Bookmark system
- Wrong-question practice
- Placement readiness score
- Interview practice
- Teacher dashboard and quiz/question management
- Admin dashboard and user/quiz/question oversight
- Institute dashboard, batch management, assignments, and analytics
- AI quiz generator placeholder with mock generation
- Certificate generation and verification placeholder
- Notifications and activity timeline
- Leaderboard, XP, badges, and gamification
- CSIT802 JSON seed/import script
- Production-readiness docs and QA checklist

## Tech Stack

Frontend:

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Zustand
- Recharts
- Lucide React

Backend:

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Express Validator
- Helmet
- CORS
- Express Rate Limit

## Folder Structure

```text
backend/
  src/
    config/        MongoDB connection
    controllers/   Route handlers
    middleware/    Auth, RBAC, validation, errors
    models/        Mongoose schemas
    routes/        Express routers
    scripts/       CSIT802 import script
    seed/          Demo data
    services/      Business logic
    utils/         Shared helpers

frontend/
  src/
    api/           Axios client
    components/    Shared UI components
    layouts/       Sidebar shell
    pages/         Route pages
    store/         Zustand auth store
    utils/         Mock/fallback data

question-bank/
  cyber-security/csit802/
  cyber-security/csit803/
  aptitude/
  interview/
  linux/
  mern/
  mysql/
  networking/
  python/
```

## User Roles

- Student: practice quizzes, view analytics, revise weak questions, bookmark questions, complete interview practice, earn certificates, XP, badges, and ranks.
- Teacher: create and manage quizzes/questions, monitor attempts, and view weak topics.
- Admin: manage users, approve teachers, oversee quizzes/questions, and monitor platform analytics.
- Institute: create batches, add students/teachers, assign quizzes, and view batch analytics.

## Main Modules

- Authentication and profile
- Student dashboard
- Quiz Bank catalog
- CSIT802 module quizzes
- Quiz engine and results
- Smart revision
- Analytics and progress
- Bookmarks
- Wrong-question practice
- Placement readiness
- Interview practice
- Teacher panel
- Admin panel
- Institute mode
- AI generator placeholder
- Certificates
- Notifications and activity timeline
- Leaderboard and gamification

## API Summary

- `/api/auth`: register, login, current user
- `/api/dashboard`: student dashboard and platform analytics
- `/api/subjects`, `/api/courses`: Quiz Bank catalog
- `/api/quizzes`: quiz listing, quiz details, attempt submission
- `/api/attempts`: submit attempts and review results
- `/api/question-bank`: question bank search, import, export, CRUD, practice
- `/api/revisions`, `/api/revision`: revision lists and wrong-question practice
- `/api/analytics`: student analytics
- `/api/progress`: subject/course progress
- `/api/bookmarks`: bookmark management
- `/api/readiness`: placement readiness score
- `/api/interview`: interview practice
- `/api/teacher`: teacher dashboard and quiz/question management
- `/api/admin`: admin dashboard and user/quiz/question management
- `/api/institute`: batches, assignments, institute analytics
- `/api/ai`: mock AI quiz generator
- `/api/certificates`: certificates and verification
- `/api/notifications`, `/api/activity`: notifications and timeline
- `/api/gamification`: XP, badges, profile, leaderboard

## Database Models

- User
- Category
- Question
- Quiz
- Attempt
- Revision
- Bookmark
- Progress
- InterviewQuestion
- InterviewPractice
- Batch
- Assignment
- Certificate
- Notification
- ActivityLog
- Badge
- UserXP
- LeaderboardEntry

## Testing Checklist

- Register and login for each role
- Confirm invalid login fails
- Confirm protected routes reject missing JWT
- Confirm student cannot access teacher/admin/institute controls
- Seed demo data
- Seed CSIT802 module quizzes
- Verify Quiz Bank -> Cyber Security -> CSIT802 -> module flow
- Attempt normal quizzes
- Attempt case-study quizzes
- Verify correct answers are hidden before submission
- Verify review shows correct answers and explanations
- Verify wrong answers create revision records
- Verify bookmarks can be added and removed
- Verify analytics and progress update after attempts
- Verify readiness score renders
- Verify interview practice completion
- Verify certificate eligibility for 80%+ scores
- Verify notifications and activity timeline
- Verify leaderboard and gamification profile
- Run frontend build
- Import backend app with Node
- Run npm audit for root, backend, and frontend

## Future Roadmap

- Import CSIT803 question bank
- Import CSIT804 and future specialization courses
- Replace mock AI generator with real OpenAI-powered generation
- Add PDF text extraction
- Add payment/subscription plans
- Add advanced institute analytics
- Add mobile app
- Add college SaaS tenant isolation
- Add proctored assessments
- Add email/SMS notifications
- Add downloadable PDF certificates
