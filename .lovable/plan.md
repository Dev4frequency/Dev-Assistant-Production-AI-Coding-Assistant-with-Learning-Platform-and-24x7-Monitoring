# Launch-readiness plan

## Work
- Stabilize sign-in/session startup and make auth failures actionable. The existing hosted database is healthy, and the signup trigger and user-data tables are present; only change database behavior if further checks identify a concrete fault.
- Update the admin form to use the requested ID/key, keep both values server-side, and bind admin-role grants to one approved signed-in account. Hold the allowlist change until the account email is confirmed.
- Make Vercel failures diagnosable instead of blank: add a missing-configuration startup message and SPA deep-link fallback. Stop tracking local `.env`, ignore future environment files, and add a safe example file plus setup instructions.
- Replace the placeholder project README with accurate setup/architecture notes and add an interview-ready project explanation that clearly discloses AI-assisted development. Do not falsify repository authorship or claim the work was AI-free.
- Verify the relevant tests and app startup; report anything that still requires the user to enter values in Vercel. No uptime guarantee is possible.

## Technical details
- Keep the existing React/Vite client and Lovable Cloud database; no second database or speculative migration.
- Keep role checks server-validated and never store admin credentials in browser code or local storage.
- Vercel must receive `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` through its environment settings; values are not copied into source or chat.
