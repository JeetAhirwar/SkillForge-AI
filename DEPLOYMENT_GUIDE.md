# Deployment Guide

This guide explains how to deploy SkillForge AI with a hosted MongoDB database, backend API, and frontend web app.

## Recommended Deployment Layout

- MongoDB: MongoDB Atlas
- Backend: Render, Railway, Fly.io, AWS, Azure, or DigitalOcean
- Frontend: Vercel, Netlify, Render static site, or any static host

## MongoDB Atlas Setup

1. Create a MongoDB Atlas account.
2. Create a new project.
3. Create a free or production cluster.
4. Create a database user with a strong password.
5. Add your deployment server IP to Network Access.
6. For early testing, you may temporarily allow `0.0.0.0/0`, then restrict it later.
7. Copy the MongoDB connection string.
8. Replace username, password, and database name:

```text
mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/skillforge_ai
```

## Backend Deployment

1. Push the repository to GitHub.
2. Create a new backend service on your hosting provider.
3. Set the root directory to:

```text
backend
```

4. Set install command:

```bash
npm install
```

5. Set start command:

```bash
npm start
```

6. Add backend environment variables:

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/skillforge_ai
JWT_SECRET=use-a-long-random-production-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain.com
NODE_ENV=production
```

7. Deploy the backend.
8. Test:

```text
https://your-backend-domain.com/api/health
```

Expected response includes:

```json
{
  "status": "ok",
  "app": "SkillForge AI"
}
```

## Frontend Deployment

1. Create a new frontend/static site on Vercel, Netlify, or similar.
2. Set the root directory to:

```text
frontend
```

3. Set install command:

```bash
npm install
```

4. Set build command:

```bash
npm run build
```

5. Set publish/output directory:

```text
dist
```

6. Add frontend environment variable:

```env
VITE_API_URL=https://your-backend-domain.com/api
```

7. Deploy the frontend.
8. Open the frontend URL and test login.

## Production Seed Commands

Run seed commands from the backend service shell or locally using the production `MONGO_URI`.

Seed demo users/data:

```bash
npm run seed
```

Seed CSIT802 quizzes:

```bash
npm run seed:csit802
```

Use demo seed data only for staging/demo deployments. Remove or rotate demo credentials before public production release.

## Common Errors and Fixes

### MongoDB connection fails

Check:

- `MONGO_URI` is correct.
- Database username/password are URL-safe.
- Atlas Network Access allows your backend server IP.
- The database user has read/write permission.

### Frontend cannot call backend

Check:

- `VITE_API_URL` points to the deployed backend `/api`.
- Backend `CLIENT_URL` matches the frontend domain.
- Backend CORS is configured for the frontend URL.
- The frontend was rebuilt after env changes.

### Login returns invalid token or unauthorized

Check:

- `JWT_SECRET` is set.
- The same backend instance signs and verifies tokens.
- User exists and is active.
- Teacher accounts may require approval.

### CSIT802 quizzes do not appear

Run:

```bash
npm run seed:csit802
```

Then verify:

- MongoDB contains CSIT802 quizzes.
- Quizzes are `isPublished: true`.
- The frontend user is logged in.
- Navigate to `Quiz Bank -> Cyber Security -> CSIT802`.

### Correct answers visible too early

Expected behavior:

- Student quiz attempt endpoint hides correct answers.
- Review endpoint shows correct answers after submission.
- Teacher/admin question management can show answers.

If this changes, inspect quiz and question-bank visibility logic before release.

### Build succeeds but bundle warning appears

The frontend may warn about a large JS chunk. This does not block deployment. Future optimization can add route-level code splitting.
