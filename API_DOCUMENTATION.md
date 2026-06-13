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

Returns quiz with questions and explanations.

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

## Question Bank

### GET `/question-bank`

Protected.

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

## AI Placeholder

### POST `/ai/generate-mcqs`

Role: `teacher`, `admin`

Body:

```json
{
  "text": "Paste notes here"
}
```

Returns mock generated MCQs. Replace controller logic with OpenAI integration when ready.
