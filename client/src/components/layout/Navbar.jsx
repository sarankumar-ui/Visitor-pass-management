
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role?.toLowerCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span className="brand-icon">V</span>
        VisitFlow
      </Link>

      <div className="navbar-links">

        
        {role === "admin" && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/users">Manage Users</Link>
            <Link to="/appointments/invite">Invite Visitor</Link>
            <Link to="/appointments/pending">Approvals</Link>

            
            <Link to="/security/issue-pass">
              Issue Visitor Pass
            </Link>
          </>
        )}

        
        {role === "host" && (
          <>
            <Link to="/host">Dashboard</Link>
            <Link to="/appointments/invite">Invite Visitor</Link>
            <Link to="/appointments/my-invitations">
              My Invitations
            </Link>
            <Link to="/appointments/pending">
              Pending Approvals
            </Link>
          </>
        )}

        
        {role === "security" && (
          <>
            <Link to="/security">Dashboard</Link>
            <Link to="/security/visitors/list">
              Visitor List
            </Link>

            
            <Link to="/security/issue-pass">
              Issue Visitor Pass
            </Link>

            <Link to="/security/scanner">QR Scanner</Link>
            <Link to="/security/logs">Check Logs</Link>
          </>
        )}

        
        {role === "visitor" && (
          <>
            <Link to="/visitor">Dashboard</Link>
            <Link to="/visitor/register">
              Visitor Registration
            </Link>

            
            <Link to="/visitor/appointment">
              Request Appointment
            </Link>

            <Link to="/visitor/pass">My Digital Pass</Link>
          </>
        )}

        <div className="navbar-user">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="user-info">
            <span>{user?.name}</span>
            <small>{role}</small>
          </div>
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
    </nav>
  );
}
