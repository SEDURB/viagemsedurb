import React, { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "admin" | "gestor" | "solicitante";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const mockUsers: Record<string, User & { password: string }> = {
  "admin@gov.br": {
    id: "1",
    name: "Carlos Silva",
    email: "admin@gov.br",
    password: "admin123",
    role: "admin",
    department: "Administração",
  },
  "gestor@gov.br": {
    id: "2",
    name: "Maria Oliveira",
    email: "gestor@gov.br",
    password: "gestor123",
    role: "gestor",
    department: "Gestão de Frota",
  },
  "solicitante@gov.br": {
    id: "3",
    name: "João Santos",
    email: "solicitante@gov.br",
    password: "sol123",
    role: "solicitante",
    department: "Secretaria de Educação",
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, password: string): boolean => {
    const found = mockUsers[email];
    if (found && found.password === password) {
      const { password: _, ...userData } = found;
      setUser(userData);
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
