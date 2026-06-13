# Testing Guide

Use this guide to test SkillForge AI before release or deployment.

## Setup

Install dependencies:

```bash
npm run install:all
```

Create env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Seed data:

```bash
npm run seed
npm run seed:csit802
```

Start the app:

```bash
npm run dev
```

## Auth Testing

1. Open `http://localhost:5173`.
2. Login with:

```text
student@skillforge.ai / password123
teacher@skillforge.ai / password123
admin@skillforge.ai / password123
institute@skillforge.ai / password123
```

3. Test invalid credentials.
4. Confirm invalid login shows an error.
5. Confirm logout removes access.
6. Try protected pages after logout and confirm redirect to login.

## Quiz Testing

1. Login as student.
2. Open `/quiz-bank`.
3. Select a subject and course.
4. Start a quiz.
5. Confirm timer appears.
6. Confirm options can be selected.
7. Confirm correct answers are not visible before submission.
8. Submit the quiz.
9. Confirm score is shown.
10. Confirm review shows correct answer, selected answer, and explanation.
11. Confirm attempt history is saved.

## CSIT802 Testing

1. Run:

```bash
npm run seed:csit802
```

2. Login as student.
3. Navigate:

```text
Quiz Bank -> Cyber Security -> CSIT802
```

4. Confirm these module cards appear:

- CSIT802 - Cloud Computing Fundamentals
- CSIT802 - Cloud Application
- CSIT802 - Cloud Services Management
- CSIT802 - Cloud Security and Migration to Cloud
- CSIT802 - Case Study: Application Development
- CSIT802 - Course Assignment Case Study Based

5. Start each module quiz.
6. Submit at least one attempt.
7. Confirm wrong answers appear in Revision.
8. Run the seed command again and confirm duplicate quizzes/questions are not created.

## Case Study Testing

1. Open a case-study module quiz.
2. Confirm the case study title appears.
3. Confirm the complete scenario is visible in a highlighted scrollable area.
4. Confirm related questions appear below the case study.
5. Confirm answers are hidden before submission.
6. Submit the quiz.
7. Confirm the review page shows score, correct answers, explanations, and the original case study.

## Revision Testing

1. Submit a quiz with at least one wrong answer.
2. Open `/revision`.
3. Confirm revision groups:

- Today's Revision
- Overdue Revision
- Upcoming Revision

4. Mark a revision item reviewed.
5. Open `/revision/wrong-questions`.
6. Confirm wrong-question practice items appear.
7. Mark an item mastered and confirm it is removed from active wrong practice.

## Bookmark Testing

1. Start a quiz as student.
2. Click the bookmark icon on a question.
3. Open `/bookmarks`.
4. Confirm the question appears.
5. Toggle Practice Bookmarks mode.
6. Remove the bookmark.
7. Confirm it disappears.

## Analytics and Progress Testing

1. Complete one or more quizzes.
2. Open `/dashboard`.
3. Confirm the dashboard shows total quizzes attempted, total questions answered, average score, highest/lowest score, answer counts, revision counts, streaks, charts, subject progress, course progress, and activity timeline.

## Role-Based Access Testing

Student:

- Can access dashboard, quiz bank, revision, bookmarks, interview, certificates, leaderboard.
- Cannot access teacher dashboard, admin dashboard, institute dashboard, AI generator, or raw Question Bank management.

Teacher:

- Can access teacher dashboard and AI generator.
- Cannot access admin-only user management.

Admin:

- Can access admin dashboard.
- Can access teacher controls.
- Can access AI generator.

Institute:

- Can access institute dashboard and AI generator.
- Can manage batches and assignments.

## Teacher Testing

1. Login as teacher.
2. Open `/teacher/dashboard`.
3. Create a quiz.
4. Edit the quiz.
5. Add a question.
6. Edit the question.
7. Try delete actions and confirm confirmation prompts appear.
8. Verify student-only pages are not shown where restricted.

## Admin Testing

1. Login as admin.
2. Open `/admin/dashboard`.
3. Search users.
4. Filter users by role.
5. Approve teacher accounts.
6. Change a user role.
7. Activate/deactivate a user.
8. Confirm admin cannot delete their own account.
9. View quizzes and questions.

## Institute Testing

1. Login as institute.
2. Open `/institute/dashboard`.
3. Create a batch.
4. Add students and teachers.
5. Assign a quiz to the batch.
6. Set due date, timer, and passing score.
7. View batch analytics.
8. Login as student and confirm assigned quizzes appear.

## Certificate Testing

1. Complete a quiz with score 80% or higher.
2. Open `/certificates`.
3. Generate certificate if eligible.
4. Open certificate details.
5. Test verification route:

```text
/verify-certificate/:certificateId
```

## Notifications and Activity Testing

1. Complete a quiz.
2. Earn a certificate or receive an assignment.
3. Confirm notification bell shows unread count.
4. Open `/notifications`.
5. Mark one notification as read.
6. Mark all as read.
7. Confirm dashboard activity timeline updates.

## Leaderboard and Gamification Testing

1. Complete quiz attempts and revisions.
2. Open `/leaderboard`.
3. Confirm leaderboard rows appear.
4. Open `/profile`.
5. Confirm XP, level, badges, rank, and streak.

## Production Checks

Frontend build:

```bash
npm run build --prefix frontend
```

Backend import check:

```bash
cd backend
node -e "import('./src/app.js').then(()=>console.log('backend app import ok'))"
```

Security audits:

```bash
npm audit --audit-level=high
npm audit --audit-level=high --prefix backend
npm audit --audit-level=high --prefix frontend
```
