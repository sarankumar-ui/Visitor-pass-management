
import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <main className="unauthorized-page">
      <h1>403 - Access Denied</h1>

      <p>
        You do not have permission to access this page.
      </p>

      <Link to="/dashboard">
        Return to Dashboard
      </Link>
    </main>
  );
}
