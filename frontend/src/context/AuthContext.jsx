import { useState, useEffect } from "react";
import AuthContext from "./authContextValue.js";
import authService from "../services/authService.js";

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    authService
      .getMe()
      .then((result) => {
        if (isMounted) {
          if (result.success && result.data?.admin) {
            setAdmin(result.data.admin);
          } else {
            setAdmin(null);
          }
        }
      })
      .catch(() => {
        if (isMounted) {
          setAdmin(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAdmin(null);
    };
    window.addEventListener("rentsphere:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("rentsphere:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = async (email, password) => {
    const result = await authService.login({ email, password });
    if (result.success && result.data?.admin) {
      setAdmin(result.data.admin);
    }
    return result;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setAdmin(null);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    const result = await authService.changePassword({ currentPassword, newPassword });
    setAdmin(null);
    return result;
  };

  const refreshAdmin = async () => {
    try {
      const result = await authService.getMe();
      if (result.success && result.data?.admin) {
        setAdmin(result.data.admin);
      }
    } catch {
      setAdmin(null);
    }
  };

  const value = {
    admin,
    isAuthenticated: Boolean(admin),
    isLoading,
    login,
    logout,
    changePassword,
    refreshAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
