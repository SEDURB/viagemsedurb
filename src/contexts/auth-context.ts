import { createContext, type Context } from "react";
import type { AuthContextType } from "@/contexts/AuthContext";

const AUTH_CONTEXT_KEY = "__vehicle_auth_context__";

type GlobalWithAuthContext = typeof globalThis & {
  [AUTH_CONTEXT_KEY]?: Context<AuthContextType | undefined>;
};

const globalScope = globalThis as GlobalWithAuthContext;

export const AuthContext =
  globalScope[AUTH_CONTEXT_KEY] ?? createContext<AuthContextType | undefined>(undefined);

globalScope[AUTH_CONTEXT_KEY] = AuthContext;