import { useState } from "react";
import { FaeterjLogo } from "../components/NavBar";
import { useAuth } from "../contexts/AuthContext";

interface LoginPageProps {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    nome_curso: "",
    ano_formatura: "",
  });
  const [focused, setFocused] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(form.email, form.senha);
      } else {
        await register({
          nome: form.nome,
          email: form.email,
          senha: form.senha,
          nome_curso: form.nome_curso || null,
          ano_formatura: form.ano_formatura ? Number(form.ano_formatura) : null,
        });
      }
      onLogin();
    } catch (err: any) {
      setError(err.message || "Falha ao autenticar. Verifique seus dados.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - Form panel */}
      <div className="w-full lg:w-[45%] flex flex-col bg-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle, #1b3680 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 flex flex-col h-full p-10 lg:p-14">
          <div className="mb-10">
            <FaeterjLogo />
          </div>

          <div className="flex-1 flex flex-col justify-center max-w-sm">
            <div className="mb-6">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg"
                style={{ background: "linear-gradient(135deg, #1b3680 0%, #2563eb 100%)" }}
              >
                <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.5}>
                  <path strokeLinecap="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>

              <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "Outfit, sans-serif" }}>
                {mode === "register" ? "Cadastre-se" : "Entrar"}
              </h1>
              <p className="text-gray-500 mt-1 text-sm">
                {mode === "register"
                  ? "Crie sua conta no Portal de Egressos FAETERJ"
                  : "Acesse sua conta institucional"}
              </p>
            </div>

            {/* Tab toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6 w-fit">
              {(["login", "register"] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                    mode === m
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {m === "register" ? "Cadastro" : "Login"}
                </button>
              ))}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Seu nome completo"
                      value={form.nome}
                      onChange={e => setForm({ ...form, nome: e.target.value })}
                      onFocus={() => setFocused("nome")}
                      onBlur={() => setFocused(null)}
                      className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                      style={{
                        borderColor: focused === "nome" ? "#2563eb" : "#e5e7eb",
                        boxShadow: focused === "nome" ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                        Curso FAETERJ
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Eng. Software"
                        value={form.nome_curso}
                        onChange={e => setForm({ ...form, nome_curso: e.target.value })}
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                        Ano Formatura
                      </label>
                      <input
                        type="number"
                        placeholder="Ex: 2025"
                        value={form.ano_formatura}
                        onChange={e => setForm({ ...form, ano_formatura: e.target.value })}
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  placeholder="seu@email.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{
                    borderColor: focused === "email" ? "#2563eb" : "#e5e7eb",
                    boxShadow: focused === "email" ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.senha}
                  onChange={e => setForm({ ...form, senha: e.target.value })}
                  onFocus={() => setFocused("senha")}
                  onBlur={() => setFocused(null)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{
                    borderColor: focused === "senha" ? "#2563eb" : "#e5e7eb",
                    boxShadow: focused === "senha" ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-semibold text-white text-sm mt-2 transition-all hover:opacity-90 active:scale-[0.99] shadow-lg disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #1b3680 0%, #2563eb 100%)",
                  boxShadow: "0 4px 16px rgba(37,99,235,0.35)",
                }}
              >
                {submitting
                  ? "Aguarde..."
                  : mode === "register"
                  ? "Criar conta"
                  : "Entrar"}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Portal de Egressos · FAETERJ © 2026
            </p>
          </div>
        </div>
      </div>

      {/* Right - Info panel */}
      <div
        className="hidden lg:flex flex-col flex-1 relative overflow-hidden"
        style={{
          background: "linear-gradient(145deg, #1b3680 0%, #1e4db7 45%, #2563eb 100%)",
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, white 0%, transparent 70%)" }}
          />
          <div
            className="absolute bottom-0 left-0 w-80 h-80 opacity-15"
            style={{ background: "radial-gradient(circle, #f59e0b 0%, transparent 70%)" }}
          />
        </div>

        <div className="relative z-10 flex flex-col h-full p-14 justify-between">
          <div />

          <div>
            <div
              className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-6 tracking-wider uppercase"
              style={{ background: "rgba(245,158,11,0.2)", color: "#fcd34d", border: "1px solid rgba(245,158,11,0.35)" }}
            >
              Portal de Egressos FAETERJ
            </div>
            <h2
              className="text-6xl font-bold text-white leading-none mb-6"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Bem-<br />vindo!
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed mb-8 max-w-md">
              Este espaço foi criado para conectar ex-alunos, alunos e professores da Faculdade de Educação Tecnológica do Estado do Rio de Janeiro.
            </p>
            <p className="text-blue-200 text-sm leading-relaxed max-w-md">
              Compartilhe experiências, explore oportunidades de estágio e emprego e acompanhe cursos de atualização continuada na FAETERJ.
            </p>

            <div className="flex gap-3 mt-10">
              {[
                { n: "FAETERJ", l: "Rio de Janeiro" },
                { n: "FAETEC", l: "Rede Estadual" },
                { n: "100%", l: "Conectado" },
              ].map(stat => (
                <div
                  key={stat.l}
                  className="flex-1 rounded-xl p-4"
                  style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)" }}
                >
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: "Outfit, sans-serif" }}>
                    {stat.n}
                  </div>
                  <div className="text-xs text-blue-200 mt-0.5">{stat.l}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-blue-300/70 text-xs">
            FAETERJ · Faculdade de Educação Tecnológica do Estado do Rio de Janeiro — RJ
          </p>
        </div>
      </div>
    </div>
  );
}