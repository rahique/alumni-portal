# Alumni Portal

A university alumni portal connecting students with graduates for mentorship, career guidance, and professional networking.

**Stack:** Next.js 16 · Supabase · Tailwind CSS · Vercel

## Setup (local)

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

> **Note:** The Supabase URL should **not** include `/rest/v1/`.

### 3. Run database migrations

Open the [Supabase SQL Editor](https://supabase.com/dashboard) and run, in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_fix_auth_trigger_grants.sql`

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

**Live production URL:** [https://alumni-portal-theta-seven.vercel.app](https://alumni-portal-theta-seven.vercel.app)

### 1. Push the repo to GitHub

This project is linked to Vercel’s Git integration (`rahiques-projects/alumni-portal`). Pushes to `main` redeploy production.

### 2. Import the project on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the GitHub repository
3. Framework Preset: **Next.js** (auto-detected)
4. Leave Build Command / Output as defaults (`next build`)

### 3. Add environment variables

In **Project Settings → Environment Variables**, add both for **Production**, **Preview**, and **Development**:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon / publishable key |

Get these from Supabase → **Project Settings → API**.

### 4. Configure Supabase Auth for your Vercel domain

In Supabase → **Authentication → URL Configuration**:

1. **Site URL** → `https://alumni-portal-theta-seven.vercel.app`
2. **Redirect URLs** → add:
   - `https://alumni-portal-theta-seven.vercel.app/**`
   - `https://alumni-portal-*-rahiques-projects.vercel.app/**` (preview deployments)
   - `http://localhost:3000/**` (keep for local dev)

### 5. Deploy

Click **Deploy**. After the first deploy, every push to `main` redeploys production; other branches get Preview URLs.

### CLI alternative

```bash
npm i -g vercel
vercel login
vercel          # preview
vercel --prod   # production
```

When prompted, link the project and ensure the same env vars are set (`vercel env add`).

### Node version

Vercel should use Node 20+ (see `engines` in `package.json`). If needed, set **Node.js Version** to `20.x` under Project Settings → General.

---

## Features (MVP)

- Dual-role auth (student / alumni) with strict role separation
- Public alumni gallery
- Star/save alumni (students)
- Meeting request workflow (pending → confirmed / declined)
- Optional meeting link on accept
- Role-specific dashboards with stats and empty states

## Routes

| Route | Description |
|---|---|
| `/` | Home (marketing) |
| `/gallery` | Public alumni directory |
| `/search` | Placeholder |
| `/student/login`, `/student/signup` | Student auth |
| `/student/dashboard` | Student dashboard (protected) |
| `/alumni/login`, `/alumni/signup` | Alumni auth |
| `/alumni/dashboard` | Alumni dashboard (protected) |
