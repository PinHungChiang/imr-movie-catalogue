/**
 * Ahamid Adam | December 3, 2026
 * This route provides the IMR login page.
 * It receives the admin account configuration from the server.
 * It passes those IDs to the interactive login component.
 * It displays the account form inside the shared site layout.
 */
import { getAdminIds } from "../../lib/admin-ids.mjs";
import AdminPanel from "./AdminPanel";
import "./admin.css";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  // Pass the configured account list to the login interface.
  return (
    <main id="main" className="admin">
      <AdminPanel adminIds={getAdminIds()} />
    </main>
  );
}