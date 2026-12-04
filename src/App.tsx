import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import ForumPage from "./pages/ForumPage";
import EstagiosPage from "./pages/EstagiosPage";
import CursosPage from "./pages/CursosPage";

export type Page = "login" | "home" | "forum" | "estagios" | "cursos";

function AppContent() {
  const [page, setPage] = useState<Page>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f0f4f9" }}>
        <p className="text-sm font-semibold text-[#0f4c81]">Carregando Portal de Egressos FAETERJ...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setPage("home")} />;
  }

  return (
    <div className="min-h-screen" style={{ background: "#f0f4f9" }}>
      {page === "home" && (
        <HomePage onNavigate={setPage} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      )}
      {page === "forum" && (
        <ForumPage onNavigate={setPage} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      )}
      {page === "estagios" && (
        <EstagiosPage onNavigate={setPage} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      )}
      {page === "cursos" && (
        <CursosPage onNavigate={setPage} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}