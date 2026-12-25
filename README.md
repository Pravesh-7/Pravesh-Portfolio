# Pravesh Yadav — Full-Stack Developer Portfolio

A responsive personal developer portfolio built with **React.js** + **Vite** on the frontend and an **Express.js** + **Supabase PostgreSQL** backend architecture in `backend/`.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, JavaScript (ES6+), Framer Motion, Lucide React, modular CSS3
- **Backend (Phase 2 — Stages 1 & 2):** Node.js, Express.js, Supabase JS SDK (`@supabase/supabase-js`), PostgreSQL + RLS, `dotenv`, `cors`, `helmet`, `express-rate-limit`, `zod`
- **Linting:** Oxlint

---

## Folder Structure

```text
MyPortfolio/
├── backend/
│   ├── config/
│   │   ├── env.js
│   │   └── supabaseClient.js
│   ├── controllers/
│   │   └── healthController.js
│   ├── database/
│   │   └── migrations/
│   │       └── 001_initial_schema.sql
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validateRequest.js
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   └── index.js
│   ├── services/
│   │   └── healthService.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── public/
│   ├── images/
│   ├── favicon.svg
│   └── resume.pdf
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── sections/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Frontend Setup & Commands

```bash
# Install frontend dependencies
npm install

# Start frontend dev server (http://localhost:5173)
npm run dev

# Lint codebase
npm run lint

# Build production bundle
npm run build
```

---

## Backend Setup & Commands (Stage 1)

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your Supabase project credentials from **Supabase Dashboard → Project Settings → API**:

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend or commit `backend/.env` to Git.

### 3. Start the Backend Server

```bash
# Development mode with auto-reload (Node watch)
npm run dev

# Or standard start
npm start
```

The API server runs by default at `http://localhost:5000`.

### 4. Test the Health-Check Endpoint in Postman

1. Open **Postman** and create a **GET** request to `http://localhost:5000/api/health`.
2. Click **Send**.
3. When Supabase credentials are configured and the Stage 2 migration is applied, `database` returns:
   ```json
   {
     "provider": "supabase-postgresql",
     "configured": true,
     "connected": true,
     "schemaReady": true,
     "status": "connected"
   }
   ```

---

## Supabase Database Schema & Migration (Stage 2)

Migration file: `backend/database/migrations/001_initial_schema.sql`

### Tables

1. **`public.contact_messages`**
   - Stores contact inquiries submitted by portfolio visitors.
   - Columns: `id` (`UUID` PK, `gen_random_uuid()`), `name` (`TEXT NOT NULL`), `email` (`TEXT NOT NULL` with format check), `subject` (`TEXT`), `message` (`TEXT NOT NULL`), `created_at` (`TIMESTAMPTZ`).
2. **`public.projects`**
   - Stores dynamic portfolio projects for future API-driven rendering and admin management.
   - Columns: `id` (`UUID` PK), `title` (`TEXT NOT NULL`), `description` (`TEXT NOT NULL`), `tech_stack` (`TEXT[]`), `github_url` (`TEXT`), `live_url` (`TEXT`), `image_url` (`TEXT`), `is_published` (`BOOLEAN DEFAULT true`), `created_at` (`TIMESTAMPTZ`), `updated_at` (`TIMESTAMPTZ` auto-updated via `trg_projects_set_updated_at`).
3. **`public.admin_users`**
   - Stores authorized administrator identities referencing `auth.users(id)` (`ON DELETE CASCADE`).
   - Columns: `id` (`UUID` PK → `auth.users(id)`), `email` (`TEXT NOT NULL UNIQUE`), `created_at` (`TIMESTAMPTZ`).

### Row Level Security (RLS) Policies

RLS is enabled on all three tables, supported by the `SECURITY DEFINER` helper function `public.is_admin()`:

- **`contact_messages`:**
  - `Allow public contact message submission` (`INSERT`, `anon` & `authenticated`): Allows validated submissions (`name >= 2`, valid `email`, `message >= 10`).
  - `Allow admins to read contact messages` (`SELECT`, `authenticated`): Restricted to `public.is_admin()`.
  - `Allow admins to delete contact messages` (`DELETE`, `authenticated`): Restricted to `public.is_admin()`.
  - Anonymous visitors cannot `SELECT`, `UPDATE`, or `DELETE` any contact messages.
- **`projects`:**
  - `Allow public read access to published projects` (`SELECT`, `anon` & `authenticated`): Allows reading only rows where `is_published = true`.
  - `Allow admins to read all projects` / `insert` / `update` / `delete` (`authenticated`): Restricted to `public.is_admin()`.
- **`admin_users`:**
  - `Allow admin to read own profile` (`SELECT`, `authenticated`): Restricted to `auth.uid() = id`.
  - Public (`anon`) access is completely denied; admin creation/management is performed server-side or in the Supabase SQL Editor.

### Executing the Migration in Supabase SQL Editor

1. Open your Supabase project dashboard and go to **SQL Editor**.
2. Click **New query**.
3. Copy the entire contents of `backend/database/migrations/001_initial_schema.sql` and paste it into the editor.
4. Click **Run** (or press `Ctrl + Enter`).
5. Confirm the query completes with **Success. No rows returned**.

### Verifying Tables & RLS Policies in Supabase

Run the following verification query in **SQL Editor**:

```sql
-- Verify tables and RLS enabled status
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('contact_messages', 'projects', 'admin_users');

-- Verify active RLS policies
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

You can also inspect **Table Editor** and **Authentication → Policies** in the Supabase Dashboard to confirm the three tables and their RLS badges.

---

## Editable Frontend Placeholders

All personal details, project URLs, and contact placeholders live in `src/data/portfolioData.js` and `public/`:

1. **Profile Image:** Replace `public/images/profile-placeholder.svg` (or update `PERSONAL_INFO.profileImage`).
2. **Resume PDF:** Replace `public/resume.pdf` with your final PDF resume.
3. **Contact Email:** Replace `PERSONAL_INFO.emailPlaceholder` in `src/data/portfolioData.js`.
4. **Project Links:** Populate `githubUrl` and `liveDemoUrl` inside `PROJECTS_DATA` in `src/data/portfolioData.js`.
