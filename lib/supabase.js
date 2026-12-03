/**
 * Ahamid Adam | December 3, 2026
 * This module supplies the browser database client.
 * It reads the project URL and public key from the application environment.
 * It checks the settings and reuses the initialized client.
 * It returns a client for authentication and movie requests.
 */
import { createClient } from "@supabase/supabase-js";

let client;

export function getBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Set the Supabase URL and publishable key in .env.local.");
  }

  // Share the login session between the login form and movie editor.
  client ??= createClient(url, key);
  return client;
}