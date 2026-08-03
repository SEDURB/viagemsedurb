import { useState, type ReactNode } from "react";
import { AuthContext } from "@/contexts/auth-context";
import { api } from "@/lib/api";

export type UserRole = "admin" | "solicitante";

export interface User {
  id: string;
  ra: string;
  name: string;
  email: string;
  role: UserRole;
  sector: string;
  mustChangePassword?: boolean;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    ra: string,
    name: string,
    email: string,
    password: string,
    sector: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  markPasswordChanged: () => void;
  isAuthenticated: boolean;
}

const STORAGE_KEY = "sedurb_viagens_user";

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadStoredUser);

  const persist = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_KEY);
  };

  const login = async (email: string, password: string) => {
    try {
      const u = await api.login(email, password);
      persist(u as User);
      return { success: true };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : "Erro ao entrar." };
    }
  };

  const register = async (ra: string, name: string, email: string, password: string, sector: string) => {
    try {
      const u = await api.register({ ra, name, email, password, sector });
      persist(u as User);
      return { success: true };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : "Erro ao criar conta." };
    }
  };

  const logout = () => persist(null);

  const markPasswordChanged = () => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, mustChangePassword: false };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, markPasswordChanged, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
