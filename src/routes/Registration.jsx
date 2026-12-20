import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Signup from "../pages/auth/Signup";
import Login from "../pages/auth/Login";
import { getCurrentUser, logoutUser } from "../services/authService";

function ProtectedRoute({ children, allowedRoles }) {
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      if (!localStorage.getItem("token")) {
        if (mounted) setStatus("unauthenticated");
        return;
      }

      try {
        const data = await getCurrentUser();

        if (mounted) {
          setUser(data.user);
          setStatus("authenticated");
        }
      } catch {
        logoutUser();

        if (mounted) {
          setStatus("unauthenticated");
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);

  if (status === "loading") {
    return <p>Checking authentication...</p>;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedRoles?.length &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => {
        logoutUser();
        window.location.replace("/login");
      });
  }, []);

  const handleLogout = () => {
    logoutUser();
    window.location.replace("/login");
  };

  if (!user) return <p>Loading dashboard...</p>;

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <p>Organization: {user.organization}</p>
      <p>Your role: {user.role}</p>

      <button onClick={handleLogout}>Log out</button>
    </main>
  );
}

function Unauthorized() {
  return (
    <main>
      <h1>403 - Access denied</h1>
      <p>You do not have permission to access this page.</p>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <div>Admin dashboard</div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/security"
          element={
            <ProtectedRoute allowedRoles={["admin", "security"]}>
              <div>Security dashboard</div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/host"
          element={
            <ProtectedRoute allowedRoles={["admin", "host"]}>
              <div>Host dashboard</div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/visitor"
          element={
            <ProtectedRoute allowedRoles={["visitor"]}>
              <div>Visitor dashboard</div>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}