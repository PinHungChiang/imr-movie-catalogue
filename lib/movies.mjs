/**
 * Pin Hung Chiang | November 29, 2026
 * This module reads movie records for the IMR catalogue.
 * It takes the Supabase project URL and public key from the server environment.
 * It requests titles, actors and release years in stable alphabetical order.
 * It returns rows and their source so the page can label local previews.
 * A failed live request raises an error so the page can show a retry action.
 */
const samples = [
  { id: 1, title: "Arrival", actors: ["Amy Adams", "Jeremy Renner"], release_year: 2016 },
  { id: 2, title: "Moonlight", actors: ["Trevante Rhodes", "Mahershala Ali"], release_year: 2016 },
  { id: 3, title: "Spirited Away", actors: ["Rumi Hiiragi", "Miyu Irino"], release_year: 2001 },
  { id: 4, title: "The Truman Show", actors: ["Jim Carrey", "Laura Linney"], release_year: 1998 }
];

export async function readMovies() {
  // Local previews stay available while the database teammate sets up Supabase.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url && !key && process.env.IMR_PREVIEW === "true") {
    return { rows: samples, preview: true };
  }
  if (!url || !key) throw new Error("Supabase configuration is incomplete.");

  // Read successive pages, including when the project caps rows per response.
  const rows = [];
  const endpoint = new URL("/rest/v1/movies", url);
  endpoint.searchParams.set("select", "id,title,actors,release_year");
  endpoint.searchParams.set("order", "title.asc,id.asc");
  endpoint.searchParams.set("limit", "250");
  for (;;) {
    endpoint.searchParams.set("offset", String(rows.length));
    const response = await fetch(endpoint, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Movie request failed (" + response.status + ").");
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error("Unexpected movie response.");
    if (page.length === 0) return {rows, preview: false};
    rows.push(...page);
  }
}
