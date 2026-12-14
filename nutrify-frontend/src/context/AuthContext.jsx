import { createContext, useContext, useEffect, useState } from "react";
import { loginUser } from "../api/api.jsx";

const AuthContext = createContext(null);

// The backend token holds _id, role and email.
function readToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const user = token ? readToken(token) : null;

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    // Wrong email/password still returns status 200, so look for the token.
    if (!data?.token) throw new Error(data?.message || "Login failed");
    localStorage.setItem("token", data.token);
    setToken(data.token);
  };

  useEffect(() => {
    window.addEventListener("auth-expired", logout);
    return () => window.removeEventListener("auth-expired", logout);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
