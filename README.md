# BMH LeadDesk

A lightweight lead-management application by BMH Automations.

**Status:** Initial application scaffold — authentication and core lead capture are implemented; activities, follow-up scheduling, editing, and reporting are planned.

## Features in this scaffold
- Supabase email/password sign-in and account creation
- User-specific lead records protected by Row Level Security
- Dashboard counts for total, new, and qualified leads
- Add and search leads
- Responsive layout for desktop and mobile

## Stack
- HTML, CSS, JavaScript
- Supabase Auth and PostgreSQL
- GitHub Pages for static hosting

## Setup

1. Create a Supabase project.
2. In Supabase, open **Project Settings → API** (or API Keys).
3. Copy the Project URL and the publishable key.
4. Open `js/supabase.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_PUBLISHABLE_KEY`
5. If the database is not already set up, run `database/schema.sql` in the Supabase SQL Editor.
6. In Supabase Authentication settings, configure the Site URL and redirect URLs for your deployed app. Add your GitHub Pages URL, for example `https://YOUR_GITHUB_USERNAME.github.io/bmh-leaddesk/`.
7. Enable email/password authentication. If email confirmation is enabled, users must confirm their email before signing in.
8. Publish the repository with GitHub Pages: **Settings → Pages → Deploy from a branch → main → /(root)**.

For local testing, serve the project with a local static server rather than opening the HTML file directly.

## Security
- Never put a Supabase service-role or secret key in frontend code.
- The publishable key is intended for public client-side use when Row Level Security is enabled.
- Keep RLS enabled on all user data tables.

## Current limitations
- This is an early version. It does not yet include lead editing/deletion, activity timelines, follow-up creation, notifications, or report exports.
- Do not use real customer data until authentication, RLS, and deployment settings have been tested.
