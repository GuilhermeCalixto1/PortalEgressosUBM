import type { Page } from "../App";
import { useAuth } from "../contexts/AuthContext";

const NAV_ITEMS: { key: Page; label: string }[] = [
  { key: "home", label: "Início" },
  { key: "forum", label: "Fórum" },
  { key: "estagios", label: "Estágios" },
  { key: "cursos", label: "Cursos" },
];

interface NavBarProps {
  active: Page;
  onNavigate: (p: Page) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export default function NavBar({ active, onNavigate, searchQuery = "", onSearchChange }: NavBarProps) {
  const { user, logout } = useAuth();

  const inicial = user?.nome ? user.nome.charAt(0).toUpperCase() : "E";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              value={searchQuery}
              onChange={e => onSearchChange?.(e.target.value)}
              placeholder="Buscar no portal FAETERJ..."
              className="pl-9 pr-8 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-64 outline-none focus:border-blue-400 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange?.("")}
                title="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}

            {searchQuery.trim().length > 0 && (
              <div className="absolute left-0 mt-1.5 w-72 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[11px] font-semibold text-gray-400 uppercase">
                  Filtrar "{searchQuery}" em:
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("forum")}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 text-gray-700 flex items-center justify-between"
                >
                  <span>Fórum da Comunidade</span>
                  <span className="text-[#0f4c81] font-medium">Ir →</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("estagios")}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 text-gray-700 flex items-center justify-between"
                >
                  <span>Estágios e Vagas</span>
                  <span className="text-[#0f4c81] font-medium">Ir →</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("cursos")}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 text-gray-700 flex items-center justify-between"
                >
                  <span>Cursos de Capacitação</span>
                  <span className="text-[#0f4c81] font-medium">Ir →</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Logo FAETERJ */}
        <button onClick={() => onNavigate("home")} className="flex flex-col items-center group">
          <FaeterjLogo />
        </button>

        {/* Profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0f4c81] to-[#0096d6] flex items-center justify-center text-white text-sm font-semibold shadow">
              {inicial}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-sm font-medium text-gray-800 leading-tight">
                {user?.nome?.split(" ")[0] || "Egresso"}
              </div>
              <div className="text-[11px] text-gray-400 capitalize">{user?.perfil || "egresso"}</div>
            </div>
          </div>

          <button
            onClick={logout}
            title="Sair do portal"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
          >
            Sair
          </button>
        </div>
      </div>

      {/* Nav bar */}
      <nav className="bg-gradient-to-r from-[#0f4c81] via-[#1565a8] to-[#0096d6]">
        <div className="max-w-6xl mx-auto px-6 flex items-center">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={`relative px-6 py-3.5 text-sm font-medium tracking-wide transition-all ${
                active === item.key
                  ? "text-white"
                  : "text-sky-100 hover:text-white"
              }`}
            >
              {active === item.key && (
                <span className="absolute inset-x-2 top-1 bottom-1 bg-white/15 rounded-lg" />
              )}
              {active === item.key && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#38bdf8] rounded-t-full" />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function FaeterjLogo() {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/favicon-faeterj.avif"
        alt="FAETERJ Barra Mansa"
        className="h-11 w-auto object-contain"
      />
      <div className="hidden sm:block h-7 w-px bg-gray-200" />
      <div className="hidden sm:block text-left">
        <div
          className="text-xs font-extrabold uppercase tracking-wider leading-none"
          style={{ fontFamily: "Outfit, sans-serif", color: "#0f4c81" }}
        >
          Portal de Egressos
        </div>
        <div className="text-[10px] text-gray-500 leading-none mt-1">
          Faculdade de Educação Tecnológica do Estado do RJ
        </div>
      </div>
    </div>
  );
}

export const UbmLogo = FaeterjLogo;