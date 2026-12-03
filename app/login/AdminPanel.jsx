/**
 * Ahamid Adam | December 3, 2026
 * This component handles account sign-in and sign-out.
 * It receives the configured admin IDs and login form values.
 * It listens for session changes and checks the signed-in account.
 * It displays the relevant account actions or catalogue editing controls.
 */
"use client";

import { useEffect, useState } from "react";
import { getBrowserClient } from "../../lib/supabase";
import MovieEditor from "./MovieEditor";

export default function AdminPanel({ adminIds, catalogue = false }) {
  const [session, setSession] = useState(undefined);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Track the current login and unsubscribe when leaving the page.
  useEffect(() => {
    try {
      const { data } = getBrowserClient().auth.onAuthStateChange(
        (_event, currentSession) => setSession(currentSession)
      );

      return () => data.subscription.unsubscribe();
    } catch (error) {
      setMessage(error.message);
      setSession(null);
    }
  }, []);

  // Use the existing team accounts for sign-in and sign-out.
  async function handleSubmit(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");

    try {
      const auth = getBrowserClient().auth;

      const result = session
        ? await auth.signOut({ scope: "local" })
        : await auth.signInWithPassword({
            email: form.get("email").trim(),
            password: form.get("password"),
          });

      if (result.error) throw result.error;
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  // On the public catalogue, only signed-in admins see the movie editor.
  if (catalogue) {
    if (!session || !adminIds.includes(session.user.id)) return null;

    return (
      <section className="admin">
        <MovieEditor key={session.user.id} />
      </section>
    );
  }

  return (
    <>
      <h1>
        {session ? "Movie admin" : "Admin login"}
        <span>.</span>
      </h1>

      {session === undefined ? (
        <p>Checking login…</p>
      ) : (
        <form className="adminForm" onSubmit={handleSubmit}>
          {session ? (
            <p>Signed in as {session.user.email}</p>
          ) : (
            <>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </label>

              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
            </>
          )}

          <button disabled={busy}>
            {session ? "Sign out" : "Sign in"}
          </button>
        </form>
      )}

      {message && <p role="alert">{message}</p>}

      {session &&
        (adminIds.includes(session.user.id) ? (
          <p>
            <a href="/">Open catalogue to manage movies</a>
          </p>
        ) : (
          <p>
            {adminIds.length
              ? "This account has catalogue viewing access."
              : "Set IMR_ADMIN_UIDS in .env.local to enable the editor."}{" "}
            <a href="/">View catalogue</a>
          </p>
        ))}
    </>
  );
}