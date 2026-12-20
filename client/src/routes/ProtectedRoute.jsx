
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  
  if (loading) {
    return (
      <div className="container text-center mt-5">
        <h4>Checking authentication...</h4>
      </div>
    );
  }

  
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  
  const userRole = user.role?.toLowerCase();

  
  if (
    allowedRoles &&
    !allowedRoles.map(role => role.toLowerCase()).includes(userRole)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
