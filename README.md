# Dev-Assistant

A coding-learning platform with an AI mentor, structured modules, proctored practice tests and an in-browser IDE.

**Live demo:** https://major-project-gp-4.vercel.app

Dev-Assistant gives self-taught developers one calm path through a topic: a short lesson, a monitored practice test, then a real coding assignment in the browser. An AI mentor answers "why" questions and points you to the right module. It gives hints and approaches, not complete solutions.

## Features

- **AI mentor chat.** Replies stream in, and recommended modules show up as one-click buttons. Signed-in users' conversations are saved.
- **23 learning modules across 5 tracks:** DSA, System Design, Web, Databases and DevOps. Each module has a level, an estimated duration and a written walkthrough.
- **Proctored practice.** Timed MCQs with a strike system that flags tab switches, copy/paste, leaving fullscreen, right-clicks, DevTools shortcuts and window blur.
- **Camera presence check.** While a test runs, the camera warns you if no one is in front of the screen.
- **In-browser IDE.** A Monaco editor for JavaScript, Python and C++. JavaScript runs in the browser. Python and C++ run through a server-side code runner.
- **Paste detection** in the editor. It flags large pasted blocks before you submit.
- **Progress dashboard** with a day streak, a 14-day activity row, practice scores and a per-module breakdown.
- **Leaderboard** of the top 100 learners, plus **company-tagged interview questions**.
- **Admin panel** for users, modules, practice attempts, assignments, monitoring events and AI recommendations.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix), React Router, TanStack Query, Monaco Editor, react-markdown
- **Backend:** Supabase (Auth, Postgres with SQL migrations, Edge Functions in Deno)
- **Testing:** Vitest and Testing Library

## Quick start

Requires Node.js and a Supabase project.

```bash
git clone https://github.com/Dev4frequency/Dev-Assistant-Production-AI-Coding-Assistant-with-Learning-Platform-and-24x7-Monitoring.git
cd Dev-Assistant-Production-AI-Coding-Assistant-with-Learning-Platform-and-24x7-Monitoring
npm install
npm run dev
```

The dev server runs on http://localhost:8080.

### Environment variables

Create a local `.env` for the frontend:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

The Edge Functions in `supabase/functions/` read these secrets from the Supabase project:

```bash
LOVABLE_API_KEY=            # AI gateway key used by the chat function
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Apply the SQL in `supabase/migrations/` to set up the database tables.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite once |

## Project structure

```
src/
  pages/         Routes: Landing, Auth, Assistant, Modules, Learning, Practice, IDE, Dashboard, Ranks, Interview, Admin
  hooks/         useMonitor (strikes), useFaceMonitor (camera), usePlagiarismMonitor (paste detection)
  data/          Module content, MCQs, assignments, interview questions
supabase/
  functions/     chat, run-code, admin-users, grant-admin
  migrations/    Database schema
```
