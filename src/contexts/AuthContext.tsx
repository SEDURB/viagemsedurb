import { useState, type ReactNode } from "react";
import { mockUsers } from "@/data/mockData";
import { AuthContext } from "@/contexts/auth-context";

export type UserRole = "admin" | "gestor" | "solicitante";

export interface User {
  id: string;
  ra: string;
  name: string;
  email: string;
  role: UserRole;
  sector: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (ra: string, name: string, email: string, password: string, sector: string) => { success: boolean; error?: string };
  logout: () => void;
  isAuthenticated: boolean;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, password: string): boolean => {
    const found = mockUsers.find((u) => u.email === email && u.password === password);
    if (found) {
      const { password: _, ...userData } = found;
      setUser(userData);
      return true;
    }
    return false;
  };

  const register = (ra: string, name: string, email: string, password: string, sector: string) => {
    if (mockUsers.some((u) => u.ra === ra)) {
      return { success: false, error: "Este RA já está cadastrado." };
    }
    if (mockUsers.some((u) => u.email === email)) {
      return { success: false, error: "Este e-mail já está cadastrado." };
    }
    const newUser = {
      id: crypto.randomUUID(),
      ra,
      name,
      email,
      password,
      role: "solicitante" as UserRole,
      sector,
    };
    mockUsers.push(newUser);
    const { password: _, ...userData } = newUser;
    setUser(userData);
    return { success: true };
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

