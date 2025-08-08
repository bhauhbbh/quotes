# Project Goal — “Unfortunate Quotes”

**Stack:** Next.js (React) + TailwindCSS + Supabase (free tier) + Netlify (free tier)
**Purpose:** A lightweight, privacy-first site that surfaces short, funny/awkward quotes by public figures. Public can read; only logged-in users (Google sign-in only) can react. Reactions are anonymous to other users and the public — used only for counting and anti-abuse.

---

# Core Requirements (as requested)

1. **Beautiful quote cards**

   * Prominent quote text, small source link line.
   * Reaction buttons beneath each card: “Unfortunate” (primary negative reaction) and “Heart” (like). Show counts on buttons.
   * Smooth animations and mobile-first responsive layout using TailwindCSS.

2. **Auth for reacting only**

   * Reading content is public (no auth required).
   * Reaction requires Google Sign-in via Supabase Auth (OAuth).
   * No usernames anywhere on UI. Do not expose identifying information.
   * To enforce single reaction per quote per reaction type per user, store user\_id in DB but never display it. Use DB access controls and server-side/row-level policies to prevent exposure.

---

# High-Level Architecture

* **Frontend**: Next.js (React) hosted on Netlify. TailwindCSS for UI.
* **Auth & DB**: Supabase (Auth with Google, Postgres DB). Use Supabase client in frontend.
* **Security**: Supabase row-level security (RLS) policies to:

  * Allow public SELECT on `quotes` and aggregate reaction counts.
  * Allow authenticated users to INSERT a reaction but enforce uniqueness (via DB constraint) so a user can react only once per quote per reaction type.
  * Prevent users from reading other users’ reaction rows or revealing user\_id.
* **Hosting**: Netlify free tier for static build + Netlify Functions only if needed (optional — Supabase client from frontend is acceptable).

---

# Data Model (Postgres tables)

1. **quotes**

   * `id` (uuid, PK)
   * `text` (text, not null)
   * `speaker` (text)
   * `context` (text, nullable) — e.g., event or short note
   * `source_url` (text, nullable)
   * `year` (int, nullable)
   * `created_at` (timestamp, default now)

2. **reactions**

   * `id` (uuid, PK)
   * `quote_id` (uuid, FK -> quotes.id)
   * `user_id` (uuid) — Supabase auth uid
   * `type` (text) — enum-like values: 'unfortunate', 'heart'
   * `created_at` (timestamp, default now)
   * **Unique constraint**: `(quote_id, user_id, type)` to prevent duplicate reactions of same type by same user.
   * Indexes on `quote_id` for fast aggregation.

3. **(Optional) admin\_users**

   * `id` (uuid)
   * `email` (text)
   * Use only to allow admin to add quotes. Alternatively use Supabase row-level policy by checking user email in allowed list.

---

# Supabase RLS & Policies (summary)

* Enable RLS on `reactions`.
* Policy: Allow authenticated users to `INSERT` into `reactions` only if there is no existing row with same `(quote_id, user_id, type)` (or rely on unique constraint and handle conflict).
* Policy: Allow `SELECT` on `reactions` only for aggregated counts or restrict SELECT to owner of row. To simplify, do not expose raw `reactions` rows to clients — expose aggregated counts via RPC (Postgres function) or via view.
* Create a `quote_reaction_counts` view:

  ```sql
  CREATE VIEW quote_reaction_counts AS
  SELECT
    quote_id,
    type,
    count(*) as cnt
  FROM reactions
  GROUP BY quote_id, type;
  ```

  Allow public SELECT on this view.
* Admin-only access to `quotes` mutation (INSERT/UPDATE) via a secure server endpoint or by using Supabase policies that check `auth.role = 'authenticated' AND auth.email = ANY (ARRAY['you@yourdomain.com'])` (better: maintain an `admin_users` table and check membership).

---

# Frontend Flow

1. **Public pages**

   * Landing page with grid or feed of quote cards (paginated or infinite scroll).
   * Quote card reads `quotes` table and `quote_reaction_counts` view to show counts.
2. **Login**

   * “React” button triggers Supabase Google OAuth flow (popup).
   * Supabase returns `user` with `id` (uid). Store minimal token in local session; do not store profile data server-side.
3. **Reacting**

   * When an authenticated user clicks a reaction:

     * Frontend calls Supabase `INSERT` into `reactions` with { quote\_id, type }. Use `onConflict` (upsert) or try-catch to handle unique constraint.
     * Alternatively, use Supabase RPC `toggle_reaction(quote_id, type)` that safely inserts or deletes to allow toggling. RPC runs server-side in Postgres and respects RLS.
   * Update UI counts optimistically (increment), then reconcile with server response.
4. **Privacy**

   * Do not show who reacted.
   * Do not store/display/displayable metadata like usernames.
   * Reaction rows contain `user_id` only for enforcement; RLS prevents exposing them.

---

# UX / UI Notes

* Quote card: large serif/sans for quote line, subtle background, source line under text with small muted link for `source_url`.
* Buttons: compact icon + count, accessible (aria-labels).
* Mobile-first layout with single column, grid for larger screens.
* Share button to copy quote link or share on WhatsApp/Twitter.
* Search and filters (by speaker, year, trending) as optional features.

---

# Anti-Abuse & Rate Limits

* Enforce unique constraint to prevent same user spamming same reaction.
* Limit one reaction action per user per second (client-side throttle + optional server-side rate limiting via Supabase Functions or Netlify Function if needed).
* Basic IP-based rate limit for anonymous activity (e.g., too many signups from same IP) — note IP-based blocking is limited on serverless frontends; consider monitoring.

---

# Deployment Steps (concise)

1. **Supabase**

   * Create free project.
   * Create DB tables (`quotes`, `reactions`) and view `quote_reaction_counts`.
   * Configure Supabase Auth: enable Google provider; set OAuth redirect URL (Netlify site URL + `/.netlify/functions/auth-callback` if needed, or simply your Netlify site).
   * Add RLS policies and unique constraints.
   * Seed initial quotes (manually via SQL or the Supabase UI).
2. **Frontend**

   * Create Next.js app with TailwindCSS.
   * Install `@supabase/supabase-js`.
   * Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as Netlify environment variables (only anon key on client; secure keys stay in Supabase).
   * Implement quote listing, reaction actions, and Google sign-in flow using Supabase client.
3. **Netlify**

   * Connect GitHub repo to Netlify and enable builds.
   * Set environment variables in Netlify UI.
   * Deploy. Configure redirect/rewrite rules if using client-side auth callbacks.

---

# API / Database Access Patterns

* Public GETs:

  * `GET /api/quotes?page=1` → fetch paginated quotes + reaction counts from view.
  * Implement caching on the frontend and consider caching headers via Netlify.
* Auth actions:

  * Insert reaction: use Supabase client directly or call an RPC `toggle_reaction`.
* Admin:

  * Use Supabase SQL editor or a password-protected admin page (server-only secrets preferable).

---

# Minimal MVP Roadmap (1–2 weeks)

**Day 1–2**

* Scaffold Next.js + Tailwind. Design card UI and static mock data.
  **Day 3–4**
* Setup Supabase project, configure Google Auth, create tables + view, add seed quotes.
  **Day 5–7**
* Implement login flow and reaction insert/upsert logic. Wire up counts. Add optimistic UI.
  **Day 8–9**
* Add RLS, test policies, fix access issues.
  **Day 10**
* Polish UI, social share, mobile responsiveness, deploy to Netlify, set env vars.
  **Day 11–14**
* QA, add a small admin page to add quotes, monitor metrics, and launch.

---

# Extra Suggestions

* Start with a seed of 50–100 quotes from varied countries and eras to make the feed engaging at launch.
* Add language filters (e.g., Hindi, English) later to broaden reach in India.
* Consider an image card variant (quote + speaker photo) for shareable social posts.
* Keep moderation: since these are public figures’ statements, the legal risk is low, but avoid hateful content. Add simple admin moderation tools for removing problematic quotes.

---

If you want, I can next:

* Provide the exact SQL to create the `quotes`, `reactions`, and `quote_reaction_counts` view and the RLS policies.
* Or generate the Next.js + Tailwind quote card React component and the Supabase auth + reaction handler code.
