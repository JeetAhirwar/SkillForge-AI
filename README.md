# SkillForge AI

SkillForge AI by GhostCode Dynamics is a MERN learning, quiz practice, smart revision, interview preparation, and placement-readiness platform for students, teachers, colleges, and training institutes.

Tagline: Build Skills. Crack Interviews. Get Hired.

## Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Zustand, Recharts
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, RBAC
- Future-ready placeholders: AI MCQ generation, certificates, payments, real-time quiz battles

## Run Locally

1. Install MongoDB locally or use MongoDB Atlas.
2. Copy environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Install dependencies:

```bash
npm run install:all
```

4. Seed demo data:

```bash
npm run seed
```

5. Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000/api`

Demo logins after seeding:

- `student@skillforge.ai` / `password123`
- `teacher@skillforge.ai` / `password123`
- `admin@skillforge.ai` / `password123`
- `institute@skillforge.ai` / `password123`

## Major Flows

- Auth: Register/login returns a JWT. Axios attaches it as `Bearer <token>`.
- RBAC: `protect` verifies JWT and `authorize` restricts role-only routes.
- Quiz attempt: student submits answers, API calculates score, stores an Attempt, adds wrong questions to Revision, awards XP, updates streak, and creates a certificate placeholder if score is 80%+.
- Revision: wrong questions are scheduled for 1, 3, 7, and 15 days.
- Dashboard: aggregates attempts, weak subjects, due revisions, XP, streak, and placement readiness score.
- Teacher/Admin/Institute: UI and route/API structure are in place for management workflows.
- AI generator: mock endpoint accepts text and returns sample MCQs, ready for OpenAI integration later.

## Question Bank Management

The question bank is treated as the platform's core asset. MongoDB is the runtime source of truth for search, filtering, bookmarks, quiz generation, and analytics. The `/question-bank` folder is a clean subject-wise repository/export layer for manually maintained MCQs.

Repository structure:

```text
question-bank/
  cyber-security/cybersecurity.json
  networking/networking.json
  linux/linux.json
  python/python.json
  mysql/mysql.json
  mern/mern.json
  aptitude/aptitude.json
  interview/interview.json
```

When new questions are provided during development:

- Ask for the subject if it is missing.
- Validate each question.
- Generate a subject-prefixed ID automatically.
- Remove duplicates using subject + topic + question text.
- Preserve topic, difficulty, explanation, and tags.
- Store/sync the question into the correct subject-wise repository file.

Required question format:

```json
{
  "subject": "Cyber Security",
  "topic": "SIEM",
  "difficulty": "Intermediate",
  "question": "What is the primary purpose of a SIEM?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": "Option B",
  "explanation": "Detailed explanation",
  "tags": ["SIEM", "SOC", "Monitoring"]
}
```

Phase 1 question bank features included:

- Student: subject/topic/difficulty practice, random practice, bookmarks, wrong-question practice.
- Teacher/Admin-ready API: add question, bulk JSON import, CSV import API, edit, archive/delete, search/filter, JSON/CSV export.
- Future AI-ready fields: generated explanations, difficulty, and tags can be added through the existing import pipeline in Phase 3.

Scale approach:

- Indexed MongoDB queries power runtime access for 100 to 100,000+ questions.
- Subject/topic/difficulty/text indexes are defined on `Question`.
- Duplicate hashes prevent repeat inserts.
- JSON files are organized assets, not the only query engine.

## Important Files

- `backend/src/app.js`: Express app wiring, security middleware, routes, errors.
- `backend/src/models`: Mongoose models for User, Quiz, Question, Attempt, Revision, Category, Batch, Certificate, Badge.
- `backend/src/controllers/questionBankController.js`: question bank search, CRUD, import/export, random practice, bookmarks.
- `backend/src/services/questionBankService.js`: validation, duplicate hashing, ID generation, subject-wise repository sync.
- `backend/src/controllers/quizController.js`: quiz listing, creation, attempt submission, certificate placeholder.
- `backend/src/services/revisionService.js`: spaced revision scheduling.
- `backend/src/services/scoringService.js`: placement readiness score calculation.
- `frontend/src/App.jsx`: protected route map.
- `frontend/src/layouts/AppLayout.jsx`: sidebar dashboard layout.
- `frontend/src/pages/Dashboard.jsx`: analytics cards, chart, weak subjects.
- `frontend/src/pages/QuizAttempt.jsx`: quiz answering, instant result, explanations.
- `frontend/src/pages/Revision.jsx`: revision list and completion.

## Security Notes

- Passwords are hashed with bcrypt.
- JWT auth protects private APIs.
- Role-based access control restricts teacher/admin/institute actions.
- Input validation is applied to key auth and quiz creation endpoints.
- Helmet, CORS, rate limiting, centralized error handling, and no password selection by default are configured.

## Phase Status

- Phase 1: Auth, student dashboard, quiz attempt, result analysis, revision list, subject-wise question files.
- Phase 2: Teacher panel, admin panel, leaderboard, placement score.
- Phase 3: AI quiz generator placeholder, institute mode, certificate placeholder.
