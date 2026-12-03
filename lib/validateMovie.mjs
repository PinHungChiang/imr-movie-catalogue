
/**
 * Ahamid Adam | December 3, 2026
 * This module validates a movie submitted through the catalogue editor.
 * It receives the title, newline-separated cast, and year from a form.
 * It trims the text, removes empty cast lines, and checks the year.
 * It returns a database-ready movie or throws a readable validation error.
 *
 * Enhanced by Habin Park | December 3, 2026
 * This update improves movie input validation.
 * It checks title length and actor name length.
 * It removes duplicate actor names regardless of capitalization.
 * It validates the release year against a reasonable range.
 * It returns normalized movie data or descriptive error messages.
 */

export function validateMovie(fields) {
  const title = String(fields.get("title") ?? "").trim();

  const actors = String(fields.get("actors") ?? "")
    .split("\n")
    .map((name) => name.trim())
    .filter(Boolean);

  const year = String(fields.get("year") ?? "").trim();

  // Validate the movie title.
  if (!title) {
    throw new Error("Enter a movie title.");
  }

  if (title.length > 200) {
    throw new Error("Movie title must not exceed 200 characters.");
  }

  // Validate actor names.
  if (!actors.length) {
    throw new Error("Enter at least one actor.");
  }

  if (actors.some((name) => name.length > 100)) {
    throw new Error("Actor names must not exceed 100 characters.");
  }

  // Remove duplicate actor names.
  const seen = new Set();

  const uniqueActors = actors.filter((name) => {
    const normalized = name.toLowerCase();

    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });

  // Validate the release year.
  if (!/^\d{4}$/.test(year)) {
    throw new Error("Enter a four-digit release year.");
  }

  const releaseYear = Number(year);
  const maxYear = new Date().getFullYear() + 5;

  if (releaseYear < 1888 || releaseYear > maxYear) {
    throw new Error(
      `Release year must be between 1888 and ${maxYear}.`
    );
  }

  // Return normalized data for Supabase.
  return {
    title,
    actors: uniqueActors,
    release_year: releaseYear,
  };
}
