import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import apiClient, { saveAdminToken, clearAdminToken } from "../config/axiosClient";

const AuthContext = createContext({
  admin: null,
  hasAdmin: null,
  loading: true,
  login: async () => {},
  setupFirstAdmin: async () => {},
  logout: async () => {},
  refreshAuth: async () => {},
});

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [hasAdmin, setHasAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const statusRes = await apiClient.get("/admin-auth/status");
      setHasAdmin(Boolean(statusRes.data?.hasAdmin));
    } catch {
      setHasAdmin(true);
    }

    try {
      const meRes = await apiClient.get("/admin-auth/me");
      if (meRes.data?.authenticated && meRes.data?.admin) {
        setAdmin(meRes.data.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
      clearAdminToken();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = async (email, password) => {
    const res = await apiClient.post("/admin-auth/login", { email, password });
    if (res.data?.token) {
      saveAdminToken(res.data.token);
    }
    setAdmin(res.data?.admin || null);
    setHasAdmin(true);
    return res.data;
  };

  const setupFirstAdmin = async ({ name, email, password }) => {
    const res = await apiClient.post("/admin-auth/setup", {
      name,
      email,
      password,
    });
    if (res.data?.token) {
      saveAdminToken(res.data.token);
    }
    setAdmin(res.data?.admin || null);
    setHasAdmin(true);
    return res.data;
  };

  const logout = async () => {
    try {
      await apiClient.post("/admin-auth/logout");
    } catch {
      // Ignore network errors on logout
    } finally {
      clearAdminToken();
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        hasAdmin,
        loading,
        login,
        setupFirstAdmin,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
