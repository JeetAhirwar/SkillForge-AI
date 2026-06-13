# SkillForge AI API Documentation

Base URL: `http://localhost:5000/api`

Use `Authorization: Bearer <token>` for protected routes.

## Auth

### POST `/auth/register`

Body:

```json
{
  "name": "Student User",
  "email": "student@example.com",
  "password": "password123",
  "role": "student"
}
```

### POST `/auth/login`

Body:

```json
{
  "email": "student@skillforge.ai",
  "password": "password123"
}
```

### GET `/auth/me`

Returns the logged-in user.

## Dashboard

### GET `/dashboard/student`

Role: `student`

Returns total attempts, average score, weak subjects, XP, streak, job readiness score, today revision, recent quizzes, and recommended topics.

### GET `/dashboard/leaderboard`

Returns ranked students by XP.

### GET `/dashboard/analytics`

Role: `admin`

Returns platform totals.

## Quizzes

### GET `/quizzes`

Query filters: `category`, `difficulty`, `subject`

### GET `/quizzes/:id`

Returns quiz with questions. For students, `correctOption` and `explanation` are hidden before submission. Unpublished quizzes return `403` for students.

### POST `/quizzes`

Role: `teacher`, `admin`

Creates a quiz and optional embedded questions.

### POST `/quizzes/:id/attempt`

Role: `student`

Body:

```json
{
  "answers": [
    { "question": "QUESTION_ID", "selectedOption": 1, "timeTakenSeconds": 22 }
  ]
}
```

Creates an attempt, schedules wrong answers for revision, updates XP/streak, and creates certificate placeholder if eligible.

### POST `/attempts`

Role: `student`

Alternate attempt endpoint used by the frontend.

```json
{
  "quizId": "QUIZ_ID",
  "answers": [
    { "question": "QUESTION_ID", "selectedOption": 1 }
  ]
}
```

### GET `/attempts/:id/review`

Role: `student`

Returns the submitted attempt with correct answers, explanations, and case-study text for review.

## Catalog

### GET `/subjects`

Returns top-level Quiz Bank subject cards. CSIT802 is intentionally shown under Cyber Security.

### GET `/subjects/:subjectSlug/courses`

Returns course cards for a subject, including CSIT802, CSIT803, and CSIT804 under Cyber Security.

### GET `/courses/:courseCode/modules`

Returns module-wise playable quiz cards for a course such as CSIT802.

## Question Bank

### GET `/question-bank`

Protected. Students receive question text/options only; teacher/admin users can see correct answers and explanations.

Query filters: `search`, `subject`, `topic`, `difficulty`, `tags`, `page`, `limit`

Returns paginated bank questions in this shape:

```json
{
  "id": "CYBERSECURITY-LX00-ABC123",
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

### POST `/question-bank`

Role: `teacher`, `admin`

Adds one question, validates it, removes duplicates, generates an ID, and syncs the subject repository file.

### POST `/question-bank/import`

Role: `teacher`, `admin`

JSON body:

```json
{
  "questions": [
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
  ]
}
```

CSV import is also supported by sending `{ "csv": "subject,topic,difficulty,question,options,correctAnswer,explanation,tags\n..." }`.

### PUT `/question-bank/:id`

Role: `teacher`, `admin`

Updates one bank question by generated ID.

### DELETE `/question-bank/:id`

Role: `teacher`, `admin`

Archives one question and re-syncs the subject repository.

### GET `/question-bank/export?format=json|csv&subject=Cyber Security`

Role: `teacher`, `admin`

Exports filtered questions.

### GET `/question-bank/practice/random?subject=Python&topic=Loops&difficulty=Beginner&size=10`

Role: `student`

Generates a random practice set from the bank.

### GET `/question-bank/practice/wrong`

Role: `student`

Returns pending wrong-question revision practice.

### GET `/question-bank/bookmarks`

Role: `student`

Returns saved questions.

### POST `/question-bank/:id/bookmark`

Role: `student`

Bookmarks a question.

### DELETE `/question-bank/:id/bookmark`

Role: `student`

Removes a bookmark.

## Revisions

### GET `/revisions`

Role: `student`

### PATCH `/revisions/:id/complete`

Role: `student`

Marks the next pending revision interval as complete.

## Admin / Institute

### GET `/admin/users`

Role: `admin`, `institute`

### PATCH `/admin/teachers/:id/approve`

Role: `admin`

### GET `/admin/categories`

Protected.

### POST `/admin/categories`

Role: `admin`

### GET `/admin/quizzes`

Role: `admin`, `teacher`

### GET `/admin/batches`

Role: `admin`, `institute`

### POST `/admin/batches`

Role: `institute`

## Analytics / Progress / Readiness

### GET `/analytics/dashboard`

Role: `student`

Returns overview metrics and chart data.

### GET `/progress`

Role: `student`

Returns subject and course/module progress.

### GET `/readiness`

Role: `student`

Returns placement readiness score, weighted breakdown, course-wise readiness, and recommendations.

## Bookmarks / Interview / Certificates / Notifications / Gamification

### GET `/bookmarks`
### POST `/bookmarks`
### DELETE `/bookmarks/:id`

Role: `student`

Manage saved student questions.

### GET `/interview`
### POST `/interview/:id/practice`
### POST `/interview/:id/bookmark`

Role: `student`

Interview practice questions and progress tracking.

### GET `/certificates`
### POST `/certificates/generate`
### GET `/certificates/:id`
### GET `/certificates/verify/:certificateId`

Student certificate listing/generation and public verification.

### GET `/notifications`
### POST `/notifications`
### PATCH `/notifications/:id/read`
### PATCH `/notifications/read-all`
### GET `/activity`

Notification inbox and activity timeline.

### GET `/gamification/profile`
### GET `/gamification/leaderboard`
### POST `/gamification/award-xp`
### GET `/gamification/badges`

XP, badges, ranks, and leaderboard data.

## AI Placeholder

### POST `/ai/generate-mcqs`

Role: `teacher`, `admin`, `institute`

Body:

```json
{
  "text": "Paste notes here"
}
```

Returns mock generated MCQs. Replace controller logic with OpenAI integration when ready.

### POST `/ai/generate-from-text`
### POST `/ai/generate-from-pdf`
### POST `/ai/save-generated-questions`

Role: `teacher`, `admin`, `institute`

Mock AI generation, review/save flow, and duplicate-aware question bank insertion.
