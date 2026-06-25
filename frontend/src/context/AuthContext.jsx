import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("ps_token"));
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem("ps_user");
    return u ? JSON.parse(u) : null;
  });

  const login = (token, userData) => {
    localStorage.setItem("ps_token", token);
    localStorage.setItem("ps_user", JSON.stringify(userData));
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("ps_token");
    localStorage.removeItem("ps_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAdmin: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
