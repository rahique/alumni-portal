# Alumni Portal

A university alumni portal connecting students with graduates for mentorship, career guidance, and professional networking.

**Stack:** Next.js 16 · Supabase · Tailwind CSS

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.local` (already configured) or create one:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

> **Note:** The Supabase URL should **not** include `/rest/v1/`.

### 3. Run database migration

Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/yawxncizpymltoluqbvq/sql/new) and paste the contents of:

```
supabase/migrations/001_initial_schema.sql
```

Then click **Run**.

### 4. Disable email confirmation (optional, for dev)

In Supabase Dashboard → **Authentication** → **Providers** → **Email**, disable **Confirm email** so you can sign in immediately after signup.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
