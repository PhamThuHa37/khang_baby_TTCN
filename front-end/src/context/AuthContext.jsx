import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

const ROLE_LABEL = {
  MANAGER: "Quản lý",
  WAREHOUSE: "Thủ kho",
  SALES: "Sales",
  ONLINE_SALES: "Sale Online",
  MARKETING: "Marketing",
};

const mapStaff = (staff) => {
  if (!staff) return null;

  return {
    id: staff.id,
    name: staff.ho_ten,
    email: staff.email,
    phone: staff.so_dien_thoai || "",
    role: staff.vai_tro,
    active: staff.trang_thai === "HOAT_DONG",
    createdAt: staff.ngay_tao || null,
  };
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check session on mount
    const checkSession = async () => {
      try {
        const data = await apiRequest("/auth/me");
        if (data && data.ok) {
          setCurrentUser(mapStaff(data.staff));
        }
      } catch (error) {
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async ({ identity, password, remember }) => {
    const trimmedIdentity = (identity || "").trim();
    if (!trimmedIdentity || !password) {
      return { ok: false, message: "Vui lòng nhập đầy đủ thông tin đăng nhập." };
    }

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { identity: trimmedIdentity, password },
      });

      const user = mapStaff(data.staff);
      setCurrentUser(user);

      return { ok: true, user };
    } catch (error) {
      return { ok: false, message: error.message || "Đăng nhập không thành công." };
    }
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (error) {
      // Ignore
    }
    setCurrentUser(null);
  };

  const register = async ({ ten_dang_nhap, name, email, phone, role, password }) => {
    const trimmedEmail = (email || "").trim().toLowerCase();
    const trimmedUsername = (ten_dang_nhap || "").trim();

    if (!trimmedUsername || !trimmedEmail || !password || !name?.trim() || !role) {
      return { ok: false, message: "Vui lòng nhập đầy đủ thông tin." };
    }
    if (password.length < 8) {
      return { ok: false, message: "Mật khẩu tối thiểu 8 ký tự." };
    }

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: {
          ten_dang_nhap: trimmedUsername,
          email: trimmedEmail,
          password,
          ho_ten: name.trim(),
          so_dien_thoai: (phone || "").trim(),
          vai_tro: role,
        },
      });

      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message || "Đăng ký không thành công." };
    }
  };

  const value = useMemo(
    () => ({
      user: currentUser,
      login,
      logout,
      register,
      isLoading,
      token: !!currentUser, // provide dummy token for legacy components
      roleLabel: (role) => ROLE_LABEL[role] || role,
    }),
    [currentUser, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
