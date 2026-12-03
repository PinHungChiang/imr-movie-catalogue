/**
 * Ahamid Adam | December 3, 2026
 * This module validates a movie submitted through the catalogue editor.
 * It receives the title, newline-separated cast, and year from a form.
 * It trims the text, removes empty cast lines, and checks the year.
 * It returns a database-ready movie or throws a readable validation error.
 */
export function validateMovie(fields) {
  const title = String(fields.get("title") ?? "").trim();
  const actors = String(fields.get("actors") ?? "")
    .split("\n")
    .map((name) => name.trim())
    .filter(Boolean);
  const year = String(fields.get("year") ?? "").trim();

  // Validate all required catalogue fields before contacting Supabase.
  if (!title) {
    throw new Error("Enter a movie title.");
  }

  if (!actors.length) {
    throw new Error("Enter at least one actor.");
  }

  if (!/^\d{4}$/.test(year) || Number(year) < 1000) {
    throw new Error("Enter a four-digit release year.");
  }

  return {
    title,
    actors,
    release_year: Number(year),
  };
}