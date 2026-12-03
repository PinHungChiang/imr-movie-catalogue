/**
 * Ahamid Adam | December 3, 2026
 * This component manages the catalogue editing form.
 * It receives movie fields and loads existing records from Supabase.
 * It validates each submission and sends the requested insert, update, or delete.
 * It refreshes the list and reports the result to the administrator.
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

  // Reload the editable rows after each successful database change.
  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await getBrowserClient()
        .from("movies")
        .select("id,title,actors,release_year")
        .order("title")
        .order("id");

      if (active) {
        setListError(error?.message || "");
        if (!error) setMovies(data);
      }
    }

    load().catch((error) => {
      if (active) setListError(error.message);
    });

    return () => {
      active = false;
    };
  }, [revision]);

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

    const form = event.currentTarget;
    const fields = new FormData(form);
    let movie;

    try {
      movie = validateMovie(fields);
    } catch (error) {
      setMessage(error.message);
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
          <input name="title" required defaultValue={editing?.title || ""} />
        </label>

        <label>
          Release year
          <input
            name="year"
            type="number"
            required
            min="1000"
            max="9999"
            defaultValue={editing?.release_year || ""}
          />
        </label>

        <label>
          Cast (one name per line)
          <textarea
            name="actors"
            rows="3"
            required
            defaultValue={editing?.actors.join("\n") || ""}
          />
        </label>

        <div>
          <button disabled={busy}>
            {editing ? "Save changes" : "Add movie"}
          </button>

          {editing && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <p role="status">{message}</p>

      <h2>Manage movies</h2>

      {listError && (
        <p role="alert">
          {listError}{" "}
          <button onClick={() => setRevision((value) => value + 1)}>
            Retry
          </button>
        </p>
      )}

      <ul className="adminMovies">
        {movies.map((movie) => (
          <li key={movie.id}>
            <strong>{movie.title}</strong> ({movie.release_year}){" "}
            <span>
              <button
                disabled={busy}
                onClick={() => {
                  setEditing(movie);
                  setMessage("");
                }}
              >
                Edit
              </button>

              <button disabled={busy} onClick={() => remove(movie)}>
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}