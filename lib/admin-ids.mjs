/**
 * Ahamid Adam | December 3, 2026
 * This module reads the admin interface configuration.
 * It takes a comma-separated string of account IDs from the environment.
 * It trims the IDs and removes empty values.
 * It returns the list used to display editing controls.
 */
export function getAdminIds() {
  // Read the same three account IDs used in the database policy.
  return (process.env.IMR_ADMIN_UIDS || "")
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
}
