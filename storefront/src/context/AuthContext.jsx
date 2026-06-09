import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Note: For storefront, we are moving from localStorage to cookies for SSO
  // so token is no longer exposed directly from state.
  const [token, setToken] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/auth/me", {
          credentials: "include"
        });
        const data = await res.json();
        if (data.ok) {
          setUser(data.staff);
        }
      } catch (err) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (username, password) => {
    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identity: username, password }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message);
      
      setUser(data.staff);
      setToken(data.token); // Keep token for backward compatibility if needed in some components
      
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const register = async (ten_dang_nhap, name, email, phone, password, role) => {
    try {
      const res = await fetch("http://localhost:4000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ten_dang_nhap, ho_ten: name, email, so_dien_thoai: phone, password, vai_tro: role }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message);
      
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logout = async () => {
    try {
      await fetch("http://localhost:4000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      // Ignore error on logout
    }
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
