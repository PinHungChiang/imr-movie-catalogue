# IMR movie catalogue — Pin Hung Chiang
Next.js App Router contribution for the Internet Movies Rental Company assignment.

## Run locally
Use Node 22 LTS or newer. Run `npm ci`, copy `.env.example` to `.env.local`, then run `npm run dev` and open http://localhost:3000. With the example settings, the page explicitly labels its four sample records.

## Connect the team database
Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the environment and restart. A legacy public anon key is also supported via NEXT_PUBLIC_SUPABASE_ANON_KEY. Use only the public key. The page reads public.movies through the Supabase REST API and expects id (unique), title (text), actors (text[]) and release_year (integer). The database teammate must allow the anon role to SELECT catalogue rows under RLS for this public listing. Admin writes and login belong to the team's other modules. Live read failures show a retry link. The footer uses a fictional company email for the assignment.

## Integrate and deploy
If the team already has an App Router project, copy lib/movies.mjs and merge app/page.jsx, app/layout.jsx and app/style.css into the existing app (under src/ if applicable). Keep the team's auth providers and admin routes. After a successful movie mutation, refresh the catalogue route with router.refresh() or navigate back to it. In standalone mode run npm run build and npm start. Set both public Supabase variables on the deployment host and leave IMR_PREVIEW unset there.

## Acceptance check
Open the catalogue at a desktop and phone width. Check the title, full cast, and release year of a known database row. Use the navigation and contact links with a keyboard. Once the admin module is merged, add, edit and delete a test film and reload the list after each operation.
