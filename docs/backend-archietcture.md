# Backend Architecture Plan (Supabase + Next.js Static Export)

**Status:** Feasible as-is with the current repo (`Next.js 16` App Router + `output: 'export'`). Because Supabase runs directly from the browser via `@supabase/supabase-js` and Row-Level Security (RLS), `/admin` and live data fetching work without removing static export or adding a custom backend server.

---

## 1. System Overview

The app stays a static Next.js site (`output: 'export'`, `images: { unoptimized: true }`) with 3 parts:

1. **Public Portfolio (`/`, `app/page.tsx`)**
   - Renders immediately using existing hardcoded defaults in `components/*.tsx` (zero blank loading screen, works if Supabase is offline).
   - Fetches active rows from Supabase `portfolio_sections` on mount and overrides matching sections (`spawn`, `stats`, `inventory`, `journey`, `factions`, `puzzle`).
   - Visitor game state (XP, level, achievements, `secretsFound`, `projectsInteracted`) stays in browser `localStorage` via `lib/game-context.tsx`.
2. **Protected Admin Route (`/admin`, `app/admin/page.tsx`)**
   - Static client route (`out/admin/index.html`) gated by Supabase Auth (`email` + `password`).
   - Lists all `portfolio_sections` rows ordered by `sort_order`, lets you edit JSON/fields, toggle `is_active`, and add new sections.
3. **Supabase Backend**
   - **Postgres (`portfolio_sections`):** Stores section data as `jsonb`.
   - **Auth:** Email + password login for the single admin user (public signups disabled).
   - **RLS:** Public `SELECT` on active rows (`is_active = true`); `INSERT`/`UPDATE`/`DELETE` locked to your exact admin user ID (`auth.uid()`), **not** any `authenticated` user.
   - **Storage (`portfolio-assets`):** Optional public-read bucket for uploaded project/portrait images (writes locked to admin UID).

---

## 2. Exact Section IDs in This Repo

Use these exact IDs (matching `app/page.tsx`, `components/game-navigation.tsx`, and `components/world-map.tsx`):

| Section ID | Component | Editable Data |
|---|---|---|
| `spawn` | `components/spawn-section.tsx` | Name, role subtitle, tagline, portrait URL |
| `stats` | `components/stats-section.tsx` | `stats[]`, `skills[]`, `traits[]`, `backstory` (`equipmentItems` SVGs stay in `lib/equipment-data.tsx`) |
| `inventory` | `components/inventory-section.tsx` | `projects[]` (title, category, description, backstory, tags, status, rarity, year, URLs, xpReward, image) |
| `journey` | `components/journey-section.tsx` | `milestones[]` (id, year, title, description, type) |
| `factions` | `components/factions-section.tsx` | `factions[]` (id, name, alliance, rank, description, color, members, standing) |
| `puzzle` | `components/puzzle-room.tsx` | `floatingLoreData[]` (or keep puzzle mechanics in code) |

> **Note on `+ Add Section`:** New DB rows can render in `app/page.tsx` and `GameNavigation` using a simple generic card renderer, but `components/world-map.tsx` uses fixed coordinates and SVG lines, so new sections won't appear on the World Map unless you add coordinates for them.

---

## 3. Data Model & Security SQL (Run in Supabase SQL Editor)

```sql
create table if not exists public.portfolio_sections (
  id text primary key,
  label text not null,
  content jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_sections enable row level security;

-- Public can only read active sections
create policy "Public read active sections"
  on public.portfolio_sections
  for select
  using (is_active = true);

-- Admin (by exact UUID) can read all (including inactive) and write
-- Replace YOUR_ADMIN_USER_UUID with your user UUID from Supabase Auth -> Users
create policy "Admin full access"
  on public.portfolio_sections
  for all
  to authenticated
  using (auth.uid() = 'YOUR_ADMIN_USER_UUID'::uuid)
  with check (auth.uid() = 'YOUR_ADMIN_USER_UUID'::uuid);
```

**Why exact `auth.uid()` matters:** The Supabase anon key is public in the browser bundle. If public signups are ever enabled, checking only `to authenticated` would let anyone sign up and overwrite your portfolio. Locking RLS to your single UUID prevents that.

---

## 4. Lean File Layout (Matches Current Repo)

No `src/`, `services/`, or `hooks/` wrapper layers needed:

```text
app/
├── page.tsx                  # Fetches active portfolio_sections once, passes overrides to sections
└── admin/
    └── page.tsx              # Login gate + section list + JSON/form editor + save/add/sign-out
lib/
├── supabase.ts               # createClient() + PortfolioSection type + fetchActiveSections()
├── game-context.tsx          # Existing localStorage game state (unchanged)
└── equipment-data.tsx        # Existing SVG equipment icons (unchanged)
components/
└── ...                       # Existing section components accept optional data prop with current defaults
```

---

## 5. Step-by-Step Implementation Guide

### Step 1: Set Up Supabase Project
1. Create a project in Supabase.
2. Go to **Authentication -> Providers -> Email**:
   - Keep **Email** enabled.
   - Disable **Allow new users to sign up** (or **Confirm email** + manual user creation only).
3. Go to **Authentication -> Users -> Add user -> Create new user** with your admin email & password. Copy the generated **User UID**.
4. Run the SQL in Section 3 in **SQL Editor**, replacing `YOUR_ADMIN_USER_UUID` with your User UID.
5. *(Optional)* In **Storage**, create a public bucket named `portfolio-assets` and add an RLS policy allowing `INSERT`/`UPDATE`/`DELETE` only when `auth.uid() = 'YOUR_ADMIN_USER_UUID'::uuid`.

### Step 2: Add Environment Variables
Create `.env.local` (already gitignored by `.gitignore`? Verify `.gitignore` has `.env*` before committing) and add the same vars to Vercel:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Step 3: Install Dependency
```powershell
npm install @supabase/supabase-js
```

### Step 4: Create `lib/supabase.ts`
- Initialize `createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)`.
- Guard for missing env vars so local builds/dev still work with fallback data if env vars are unset.
- Export `PortfolioSection` type and `fetchActiveSections()` helper.

### Step 5: Seed Initial Rows
- Insert the 6 existing sections (`spawn`, `stats`, `inventory`, `journey`, `factions`, `puzzle`) with their current arrays/objects as `content` JSON so `/admin` has all sections ready to edit immediately.

### Step 6: Wire Public Sections (`components/*.tsx` + `app/page.tsx`)
- In `app/page.tsx`, fetch `portfolio_sections` once on mount and store in state (keyed by `id`).
- Pass optional `data` props to `SpawnSection`, `StatsSection`, `InventorySection`, `JourneySection`, `FactionsSection`, `PuzzleRoom`.
- Each component validates/falls back to its existing hardcoded default array if `data` is missing or malformed (so bad JSON never crashes the site).

### Step 7: Build `app/admin/page.tsx`
- On load, call `supabase.auth.getSession()` and subscribe via `onAuthStateChange`.
- If not signed in: render email + password form calling `supabase.auth.signInWithPassword({ email, password })`.
- If signed in: query all rows from `portfolio_sections` ordered by `sort_order`, render a section picker, JSON/field editor (validate JSON before saving), `is_active` toggle, `sort_order` input, `+ Add Section` button, `Save` (`upsert` + `updated_at: new Date().toISOString()`), and `Sign Out`.

### Step 8: Verify
1. Run `npx tsc --noEmit`, `npm run lint`, `npm test`, and `npm run build`.
2. Test `/admin` login with wrong password (blocked) and admin credentials (loads sections).
3. Edit a project in `inventory` in `/admin`, save, and reload `/` to confirm the update appears.
4. Test `/` with invalid env vars or offline network to confirm fallback defaults render without errors.
