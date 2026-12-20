
import {
  createContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  saveSession,
  logoutUser,
} from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (mounted) setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();

        if (mounted) {
          setUser(data.user);
        }
      } catch (error) {
        console.error(
          "Authentication check failed:",
          error.response?.data?.message || error.message
        );

        logoutUser();

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);

    saveSession(data);
    setUser(data.user);

    return data;
  };

  const signup = async (userData) => {
    const data = await registerUser(userData);

    saveSession(data);
    setUser(data.user);

    return data;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}