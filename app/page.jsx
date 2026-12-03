/**
 * Pin Hung Chiang | November 29, 2026
 * This page displays the IMR movie catalogue.
 * Its input is a set of movie records from the catalogue reader.
 * It formats the cast and release year for each title.
 * It outputs a responsive list and handles empty and unavailable catalogues.
 */
import { readMovies } from "../lib/movies.mjs";
import { getAdminIds } from "../lib/admin-ids.mjs";
import AdminPanel from "./login/AdminPanel";
import "./login/admin.css";

export const dynamic = "force-dynamic";

export default async function Catalogue() {
  let catalogue;
  try {
    catalogue = await readMovies();
  } catch (error) {
    console.error("Catalogue read failed:", error.message);
  }

  // Keep read failures distinct from a successful query with zero records.
  return (
    <main id="main"><section id="catalogue" aria-labelledby="catalogue-title">
      <h1 id="catalogue-title">Film catalogue<span>.</span></h1>
      {!catalogue ? (
        <p role="alert">The catalogue is unavailable. <a href="/">Try again</a></p>
      ) : (
        <>
          <p className="count">{catalogue.rows.length} {catalogue.rows.length === 1 ? "film" : "films"}{catalogue.preview && " · Sample catalogue"}</p>
          {catalogue.rows.length === 0 ? <p>No films have been added yet.</p> : (
            <ul className="films" aria-label="Movies">
              {catalogue.rows.map(movie => (
                <li key={movie.id}>
                  <div><h2>{movie.title}</h2><p className="cast"><b>Cast</b> {movie.actors?.join(", ") || "Unlisted"}</p></div>
                  <span className="year" aria-label={"Release year " + movie.release_year}>{movie.release_year}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
      {/* Only an authenticated, approved administrator sees these controls. */}
      <AdminPanel adminIds={getAdminIds()} catalogue />
    </main>
  );
}
