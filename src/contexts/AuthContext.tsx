import React, { createContext, useContext, useState, useEffect } from "react";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: "egresso" | "aluno" | "professor";
  ano_formatura?: number | null;
  nome_curso?: string | null;
  biografia?: string | null;
  url_linkedin?: string | null;
}

interface RegisterPayload {
  nome: string;
  email: string;
  senha: string;
  perfil?: string;
  ano_formatura?: number | null;
  nome_curso?: string | null;
}

interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  authFetch: (path: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("@PortalUBM:token");
    const savedUser = localStorage.getItem("@PortalUBM:user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  async function authFetch(path: string, options: RequestInit = {}) {
    const currentToken = localStorage.getItem("@PortalUBM:token");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (currentToken) {
      headers["Authorization"] = `Bearer ${currentToken}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      logout();
    }

    return response;
  }

  async function login(email: string, senha: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Erro ao realizar login.");
    }

    localStorage.setItem("@PortalUBM:token", data.token);
    localStorage.setItem("@PortalUBM:user", JSON.stringify(data.usuario));
    setToken(data.token);
    setUser(data.usuario);
  }

  async function register(payload: RegisterPayload) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Erro ao cadastrar usuário.");
    }

    // Já faz o login automático após cadastrar
    await login(payload.email, payload.senha);
  }

  async function refreshProfile() {
    const currentToken = localStorage.getItem("@PortalUBM:token");
    if (!currentToken) return;

    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${currentToken}` },
    });

    if (res.ok) {
      const data = await res.json();
      localStorage.setItem("@PortalUBM:user", JSON.stringify(data.usuario));
      setUser(data.usuario);
    } else if (res.status === 401) {
      logout();
    }
  }

  function logout() {
    localStorage.removeItem("@PortalUBM:token");
    localStorage.removeItem("@PortalUBM:user");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}