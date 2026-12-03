# IMR movie catalogue
Next.js App Router project for the Internet Movies Rental Company assignment.

## Run locally
Use Node 22 LTS. Run `npm ci`, copy `.env.example` to `.env.local`, then run `npm run dev` and open http://localhost:3000. With the example settings, the public page explicitly labels its four sample records.

## Connect the team database
Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the team project's public settings. A legacy public anon key is also supported. Set IMR_PREVIEW=false for the live catalogue. Set IMR_ADMIN_UIDS to the comma-separated Supabase Auth user IDs approved by the database administrator. These IDs must match the database RLS policies. Do not commit .env.local or service-role keys.

The catalogue reads public.movies and expects id (unique), title (text), actors (text[]) and release_year (integer). RLS must allow anonymous SELECT for the public listing and restrict insert, update and delete to approved admin accounts. The client-side editor visibility check is not a substitute for RLS.

## Test and build
- `npm test` runs the movie validation tests.
- `npm run build` builds the Next.js production application.
- `npm start` runs the production build.

## Deploy
Import the GitHub repository into a Next.js-compatible deployment host (e.g. Vercel), select main and configure the four environment variables from .env.example with the live values above. Configure the deployed URL and any required authentication redirect URLs in the team Supabase project's Auth settings. Never add account passwords to the repository.

## Acceptance check
Open the catalogue at desktop and phone widths. Check the title, full cast and release year of a known database row. Verify login and sign-out, verify non-admin users cannot modify movies, and use an approved admin account to add, edit, search and delete a test movie. Confirm public catalogue changes after each operation. Check duplicate title/year and invalid input handling. Record actual results before submission.

## Team contributions
- Pin Hung Chiang: public catalogue, layout, styling, Supabase read integration.
- Ahamid Adam: Supabase client, admin login and movie editor.
- Habin Park: movie search, duplicate detection, validation improvements and automated tests.
