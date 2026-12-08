import { createContext, useContext, useState } from "react";
import { loginUser, signupUser } from "../services/authService";

const STORAGE_KEY = "unipass_user";
const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  const persistUser = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async (credentials) => {
    const authenticatedUser = await loginUser(credentials);
    persistUser(authenticatedUser);
    return authenticatedUser;
  };

  const signup = async (registrationData) => {
    const createdUser = await signupUser(registrationData);
    persistUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    persistUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
