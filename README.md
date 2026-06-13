# SkillForge AI

**SkillForge AI by GhostCode Dynamics**  
**Build Skills. Crack Interviews. Get Hired.**

SkillForge AI is a MERN-based learning, quiz practice, smart revision, interview preparation, placement readiness, and institute assessment platform for students, teachers, admins, and colleges/training institutes.

## Screenshots

Add screenshots here before publishing:

- Student dashboard
- Quiz Bank subject/course/module flow
- CSIT802 quiz attempt
- Result review and revision page
- Teacher dashboard
- Admin dashboard
- Institute dashboard

## Features

- JWT authentication with student, teacher, admin, and institute roles
- Protected frontend routes and backend role-based access control
- Student dashboard with analytics, progress, readiness score, activity timeline, XP, and streaks
- Quiz Bank navigation: Subject -> Course -> Module Quiz
- CSIT802 under Cyber Security, with Cloud Computing as its subject/module area
- Timer-based quiz attempt flow
- Backend score calculation
- Correct answers hidden before submission
- Result review with answers and explanations
- Case-study quiz support with linked scenario text
- Smart revision engine for wrong answers
- Bookmarks and bookmarked-question practice
- Wrong-question practice
- Interview practice module
- Placement readiness score
- Teacher dashboard and quiz/question management
- Admin dashboard and user/quiz/question oversight
- Institute dashboard, batches, assignments, and batch analytics
- AI quiz generator placeholder with mock generation
- Certificate eligibility, generation, and verification placeholder
- Notifications and activity timeline
- Leaderboard, XP, badges, and gamification
- CSIT802 JSON question-bank import script

## Tech Stack

Frontend:

- React.js with Vite
- Tailwind CSS
- React Router
- Axios
- Zustand
- Recharts
- Lucide React

Backend:

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Express Validator
- Helmet, CORS, rate limiting

## Folder Structure

```text
SkillForge AI/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      scripts/
      seed/
      services/
      utils/
      app.js
      server.js
    .env.example
    package.json

  frontend/
    src/
      api/
      components/
      layouts/
      pages/
      store/
      utils/
      App.jsx
      main.jsx
    .env.example
    package.json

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

  API_DOCUMENTATION.md
  DEPLOYMENT_GUIDE.md
  FINAL_PROJECT_REPORT.md
  FUTURE_ROADMAP.md
  QUESTION_BANK_WORKFLOW.md
  TESTING_GUIDE.md
  README.md
```

## Installation

```bash
npm run install:all
```

Or install each app separately:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

## Environment Variables

Create backend and frontend env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Backend `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillforge_ai
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Commands

Start backend and frontend together:

```bash
npm run dev
```

Start backend only:

```bash
npm run dev --prefix backend
```

Start frontend only:

```bash
npm run dev --prefix frontend
```

Build frontend:

```bash
npm run build --prefix frontend
```

## Seed Commands

Seed demo users, categories, quizzes, and starter data:

```bash
npm run seed
```

Import CSIT802 question-bank JSON files as playable module quizzes:

```bash
npm run seed:csit802
```

Demo users after seed:

```text
student@skillforge.ai / password123
teacher@skillforge.ai / password123
admin@skillforge.ai / password123
institute@skillforge.ai / password123
```

## User Roles

- Student: attempts quizzes, reviews results, tracks revision, bookmarks questions, practices interviews, earns XP/badges/certificates.
- Teacher: manages quizzes and questions, reviews class attempts, tracks weak topics.
- Admin: manages users, approves teachers, oversees quizzes/questions, and monitors platform analytics.
- Institute: manages batches, teachers, students, assignments, and batch analytics.

## Core Navigation

```text
/quiz-bank
  -> /quiz-bank/subject/cyber-security
  -> /quiz-bank/course/CSIT802
  -> /quiz/:quizId/start
  -> /quiz/:attemptId/review
```

CSIT802 hierarchy:

```text
Cyber Security
  CSIT802 - Cloud Infrastructure and Services
    Subject/Area: Cloud Computing
    Module quizzes:
      Cloud Computing Fundamentals
      Cloud Application
      Cloud Services Management
      Cloud Security and Migration to Cloud
      Case Study: Application Development
      Course Assignment Case Study Based
```

## Security Notes

- Passwords are hashed with bcrypt.
- JWT protects private API routes.
- Backend role middleware restricts protected actions.
- Students cannot access teacher/admin/institute controls.
- Students cannot fetch unpublished quizzes.
- Quiz scoring is calculated on the backend.
- Correct answers and explanations are hidden before quiz submission.
- Helmet, CORS, rate limiting, validation, and centralized error handling are configured.

## Documentation

- [Final Project Report](FINAL_PROJECT_REPORT.md)
- [API Documentation](API_DOCUMENTATION.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Testing Guide](TESTING_GUIDE.md)
- [Future Roadmap](FUTURE_ROADMAP.md)
- [Question Bank Workflow](QUESTION_BANK_WORKFLOW.md)

## Contribution Guide

1. Create a feature branch.
2. Keep changes scoped to the requested module.
3. Do not modify question text, answer keys, or explanations unless explicitly requested.
4. Run the frontend build before submitting changes.
5. Verify backend import with:

```bash
cd backend
node -e "import('./src/app.js').then(()=>console.log('backend app import ok'))"
```

6. Run security audits:

```bash
npm audit --audit-level=high
npm audit --audit-level=high --prefix backend
npm audit --audit-level=high --prefix frontend
```

## License

Private project by GhostCode Dynamics. Add a license file before public release if required.
