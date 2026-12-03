
/**
 * Ahamid Adam | December 3, 2026
 * This component manages the catalogue editing form.
 * It receives movie fields and loads existing records from Supabase.
 * It validates each submission and sends the requested insert, update, or delete.
 * It refreshes the list and reports the result to the administrator.
 *
 * Enhanced by Habin Park | December 3, 2026
 * This update adds movie search and duplicate movie validation.
 * It filters movies by title, actor name, and release year.
 * It improves form restrictions and loading feedback.
 * It prevents unnecessary interactions while saving data.
 * It displays helpful messages when no matching movies are found.
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { validateMovie } from "../../lib/validateMovie.mjs";
import { getBrowserClient } from "../../lib/supabase";

export default function MovieEditor() {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [listError, setListError] = useState("");

  // Habin: Search and loading states.
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const maxYear = new Date().getFullYear() + 5;

  // Reload the editable rows after each successful database change.
  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);

      const { data, error } = await getBrowserClient()
        .from("movies")
        .select("id,title,actors,release_year")
        .order("title")
        .order("id");

      if (active) {
        setListError(error?.message || "");

        if (!error) {
          setMovies(data || []);
        }

        setLoading(false);
      }
    }

    load().catch((error) => {
      if (active) {
        setListError(error.message);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [revision]);

  // Habin: Filter movies by title, actor name, or release year.
  const searchTerm = search.trim().toLowerCase();

  const filteredMovies = movies.filter((movie) => {
    const title = movie.title.toLowerCase();
    const actors = (movie.actors || []).join(" ").toLowerCase();
    const year = String(movie.release_year);

    return (
      title.includes(searchTerm) ||
      actors.includes(searchTerm) ||
      year.includes(searchTerm)
    );
  });

  // Confirm that Supabase actually changed a row before reporting success.
  async function change(query, successMessage) {
    setBusy(true);
    setMessage("");

    try {
      const { data, error } = await query.select("id").maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "No movie changed. Check your admin permission and refresh the list."
        );
      }

      router.refresh();
      setMessage(successMessage);
      setEditing(null);
      setRevision((value) => value + 1);

      return true;
    } catch (error) {
      setMessage(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  // Validate the form before choosing an insert or update.
  async function save(event) {
    event.preventDefault();

    if (busy || loading) return;

    const form = event.currentTarget;
    const fields = new FormData(form);

    let movie;

    try {
      movie = validateMovie(fields);
    } catch (error) {
      setMessage(error.message);
      return;
    }

    // Habin: Prevent duplicate movies with the same title and year.
    // Exclude the current movie when editing an existing record.
    const duplicate = movies.some((existingMovie) => {
      return (
        existingMovie.id !== editing?.id &&
        existingMovie.title.trim().toLowerCase() ===
          movie.title.trim().toLowerCase() &&
        Number(existingMovie.release_year) ===
          Number(movie.release_year)
      );
    });

    if (duplicate) {
      setMessage(
        "A movie with the same title and release year already exists."
      );
      return;
    }

    const table = getBrowserClient().from("movies");

    const query = editing
      ? table.update(movie).eq("id", editing.id)
      : table.insert(movie);

    const saved = await change(
      query,
      editing ? "Movie updated." : "Movie added."
    );

    if (saved) form.reset();
  }

  // Ask for confirmation before deleting the selected movie.
  function remove(movie) {
    if (busy) return;

    if (!window.confirm(`Delete "${movie.title}" from the catalogue?`)) {
      return;
    }

    const query = getBrowserClient()
      .from("movies")
      .delete()
      .eq("id", movie.id);

    change(query, "Movie deleted.");
  }

  return (
    <section>
      <h2>{editing ? "Edit movie" : "Add movie"}</h2>

      <form
        key={editing?.id || "new"}
        className="adminForm"
        onSubmit={save}
      >
        <label>
          Title
          <input
            name="title"
            required
            maxLength={200}
            disabled={busy}
            defaultValue={editing?.title || ""}
          />
        </label>

        <label>
          Release year
          <input
            name="year"
            type="number"
            required
            min="1888"
            max={maxYear}
            step="1"
            disabled={busy}
            defaultValue={editing?.release_year || ""}
          />
        </label>

        <label>
          Cast (one name per line)
          <textarea
            name="actors"
            rows="3"
            required
            disabled={busy}
            defaultValue={editing?.actors?.join("\n") || ""}
          />
        </label>

        <div>
          <button
            type="submit"
            disabled={busy || loading || Boolean(listError)}
          >
            {busy
              ? "Processing..."
              : editing
              ? "Save changes"
              : "Add movie"}
          </button>

          {editing && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setEditing(null);
                setMessage("");
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <p role="status">{message}</p>

      <h2>Manage movies</h2>

      {/* Habin: Movie search and result count. */}
      <div className="adminForm">
        <label>
          Search movies
          <input
            type="search"
            placeholder="Search by title, actor, or year"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
          >
            Clear search
          </button>
        )}
      </div>

      {!loading && !listError && (
        <p role="status">
          Showing {filteredMovies.length} of {movies.length} movies.
        </p>
      )}

      {loading && <p role="status">Loading movies...</p>}

      {listError && (
        <p role="alert">
          {listError}{" "}
          <button
            type="button"
            disabled={loading || busy}
            onClick={() => setRevision((value) => value + 1)}
          >
            Retry
          </button>
        </p>
      )}

      {!loading && !listError && filteredMovies.length === 0 && (
        <p>
          {search
            ? "No movies match your search."
            : "No movies in the catalogue."}
        </p>
      )}

      <ul className="adminMovies">
        {filteredMovies.map((movie) => (
          <li key={movie.id}>
            <strong>{movie.title}</strong> ({movie.release_year}){" "}

            <span>
              <button
                disabled={busy || loading}
                onClick={() => {
                  setEditing(movie);
                  setMessage("");
                }}
              >
                Edit
              </button>

              <button
                disabled={busy || loading}
                onClick={() => remove(movie)}
              >
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
