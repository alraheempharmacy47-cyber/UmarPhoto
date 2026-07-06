# UMER ENTERPRISES — Document Upload & Print Management Portal

A production-ready customer upload portal + admin print-management dashboard.
Frontend: React 18 + Vite. Backend: Supabase (Postgres, Auth, Storage, Edge Functions).
Hosting: Netlify.

## What customers can do
- Upload PDF / JPG / PNG / WEBP / DOC / DOCX / ZIP files (up to 100 MB each, multiple at once) with no account.
- Get a job ID (e.g. `UE-20260706-0001`) and a confirmation screen.
- Look up the status of a job they submitted (filename, category, expiry) — never re-download or reopen the file itself.

## What admins can do
- Sign in (Supabase Auth) to a dashboard with today's uploads, pending/printed/expired/deleted counts, and storage used.
- View **print job analytics** — daily / weekly / monthly breakdowns and a custom date-range picker — under Dashboard → "Print jobs completed".
- Search, filter, sort, preview (inline for images/PDF), print (browser print dialog), rename, and delete uploads.
- Manage the category list shown on the upload form.

Every file is force-deleted — storage object **and** database row — exactly 24 hours after upload, with no manual step (see "Auto-delete" below).

---

## 1. Project structure

```
src/
  components/
    layout/      Navbar, Footer, AdminLayout
    landing/      Hero, Features, HowItWorks, FAQ, Contact
    upload/       Dropzone, FilePreviewCard (progress/cancel/retry)
    admin/        StatCard, TrendChart, DateRangePicker, PreviewModal, RequireAdmin
    common/       Logo, ThemeToggle
  pages/           One file per route (LandingPage, UploadPage, SuccessPage,
                   TrackStatusPage, AdminLoginPage, AdminDashboardPage,
                   AdminUploadsPage, AdminCategoriesPage, NotFoundPage)
  services/        supabaseClient, uploadService, adminService, authService, analyticsService
  hooks/           useAuth, useTheme
  utils/           fileValidation, formatters, jobId
  config/          constants.js (single source of truth for limits, categories, colors)
  styles/          global.css (design tokens, light/dark theme, glassmorphism)
supabase/
  schema.sql             all tables, RLS policies, job-ID sequence, expiry marking
  storage_policies.sql   bucket creation + storage RLS
  functions/cleanup-expired/index.ts   scheduled hard-delete Edge Function
netlify.toml       build + redirect + security headers
.env.example       required environment variables
```

## 2. Supabase setup

1. Create a new project at supabase.com.
2. Open **SQL Editor** and run, in order:
   - `supabase/schema.sql`
   - `supabase/storage_policies.sql`
3. Create your first admin:
   - In **Authentication → Users**, add a user with an email + password.
   - In **SQL Editor**, run:
     ```sql
     insert into public.admins (user_id, name, email)
     values ('<the user's UUID from step above>', 'Admin Name', 'admin@example.com');
     ```
4. Deploy the cleanup function:
   ```bash
   supabase functions deploy cleanup-expired
   supabase secrets set CLEANUP_SECRET=some-long-random-string
   ```
5. Schedule it to run every 15 minutes (Supabase Dashboard → Edge Functions → cleanup-expired → Schedules, or via the CLI):
   ```bash
   supabase functions schedule cleanup-expired --cron "*/15 * * * *"
   ```
   Point the scheduler at `https://<project-ref>.functions.supabase.co/cleanup-expired?secret=<CLEANUP_SECRET>`.

   `pg_cron` (enabled in `schema.sql`) separately marks rows `expired` every 5 minutes so the dashboard reflects status quickly; the Edge Function does the actual hard delete of the file + row.

## 3. Local development

```bash
npm install
cp .env.example .env      # then fill in your Supabase URL + anon key
npm run dev
```

## 4. Deploy to Netlify

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Build command `npm run build`, publish directory `dist` (already set in `netlify.toml`).
4. Add environment variables under **Site settings → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. `netlify.toml` already includes the SPA redirect rule so client-side routes (e.g. `/admin/dashboard`) work on refresh.

## 5. Security notes

- The Storage bucket is **private**; customers can only `INSERT`, never list/read/update/delete. Admin file access goes through short-lived signed URLs.
- Row Level Security is enabled on every table; admin-only actions check membership in the `admins` table via the `is_admin()` SQL function, not just "is signed in."
- File type and 100 MB size limits are enforced twice: client-side (`src/utils/fileValidation.js`) and server-side (Storage bucket `allowed_mime_types` / `file_size_limit`).
- Filenames are sanitized and given a random suffix before storage (`sanitizeFilename`) to avoid collisions and path traversal.
- The Storage service role key is never shipped to the browser — it lives only in the Edge Function's secrets.

## 6. Customizing

- Colors, fonts, categories, file-size limits: `src/config/constants.js` and CSS variables in `src/styles/global.css`.
- Company name, phone, email, address, QR target: `COMPANY` object in `src/config/constants.js`.
