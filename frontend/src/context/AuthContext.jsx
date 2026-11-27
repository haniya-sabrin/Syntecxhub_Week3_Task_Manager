import { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("taskUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("taskToken") || ""
  );

  const register = async (name, email, password) => {
    const response = await axios.post(`${API_URL}/auth/register`, {
      name,
      email,
      password,
    });

    return response.data;
  };

  const login = async (email, password) => {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email,
      password,
    });

    localStorage.setItem("taskToken", response.data.token);
    localStorage.setItem("taskUser", JSON.stringify(response.data.user));

    setToken(response.data.token);
    setUser(response.data.user);

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("taskToken");
    localStorage.removeItem("taskUser");

    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);