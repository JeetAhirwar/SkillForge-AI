# Question Bank Workflow

This file defines how incoming MCQs must be handled during SkillForge AI development.

## Before Import

If the user provides questions without a subject, ask for the subject name before storing them.

Do not assume critical metadata when it affects organization, analytics, or future learning workflows. Ask for missing:

- Subject
- Topic
- Difficulty
- Correct answer
- Explanation
- Tags, when important for search or analytics

## Required Shape

```json
{
  "id": "auto-generated",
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

## Storage Rules

- Validate format before saving.
- Generate IDs automatically.
- Remove duplicates.
- Preserve explanations.
- Preserve difficulty.
- Preserve topic/category mapping.
- Store questions in MongoDB for runtime use.
- Sync subject-wise JSON files under `/question-bank`.

## Subject Repository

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

## Scale Rule

MongoDB is the primary query engine. JSON files are organized repository/export artifacts. This keeps the system ready for 100, 1,000, 10,000, and 100,000+ questions without changing the main architecture.
