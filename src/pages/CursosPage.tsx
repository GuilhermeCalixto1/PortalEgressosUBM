import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import type { Page } from "../App";
import { useAuth } from "../contexts/AuthContext";

interface Curso {
  id: string;
  titulo: string;
  descricao: string;
  modalidade: string | null;
  carga_horaria: number | null;
  total_inscritos: number;
  inscrito: boolean;
}

interface CursosPageProps {
  onNavigate: (p: Page) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export default function CursosPage({ onNavigate, searchQuery = "", onSearchChange }: CursosPageProps) {
  const { authFetch } = useAuth();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroModalidade, setFiltroModalidade] = useState("Todos");
  const [busca, setBusca] = useState("");
  const [inscrevendoId, setInscrevendoId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tipo: "ok" | "erro"; msg: string } | null>(null);

  const [novoCurso, setNovoCurso] = useState({
    titulo: "",
    modalidade: "Presencial",
    carga_horaria: "",
    descricao: "",
  });
  const [salvandoCurso, setSalvandoCurso] = useState(false);

  useEffect(() => {
    carregarCursos();
  }, []);

  async function carregarCursos() {
    setLoading(true);
    try {
      const res = await authFetch("/cursos");
      const data = await res.json();
      if (res.ok) {
        setCursos(data.cursos || []);
      }
    } catch {
      setFeedback({ tipo: "erro", msg: "Erro ao conectar com o servidor." });
    } finally {
      setLoading(false);
    }
  }

  async function handleInscrever(cursoId: string) {
    setInscrevendoId(cursoId);
    setFeedback(null);
    try {
      const res = await authFetch(`/cursos/${cursoId}/inscrever`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao realizar inscrição.");

      setCursos(prev =>
        prev.map(c =>
          c.id === cursoId
            ? { ...c, inscrito: true, total_inscritos: c.total_inscritos + 1 }
            : c
        )
      );
      setFeedback({ tipo: "ok", msg: "Inscrição no curso realizada com sucesso!" });
    } catch (err: any) {
      setFeedback({ tipo: "erro", msg: err.message });
    } finally {
      setInscrevendoId(null);
    }
  }

  async function handleCriarCurso(e: React.FormEvent) {
    e.preventDefault();
    if (!novoCurso.titulo.trim() || !novoCurso.descricao.trim()) return;
    setSalvandoCurso(true);
    setFeedback(null);

    try {
      const res = await authFetch("/cursos", {
        method: "POST",
        body: JSON.stringify(novoCurso),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao cadastrar curso.");

      setCursos(prev => [data.curso, ...prev]);
      setNovoCurso({ titulo: "", modalidade: "Presencial", carga_horaria: "", descricao: "" });
      setFeedback({ tipo: "ok", msg: "Curso publicado no Portal FAETERJ!" });
    } catch (err: any) {
      setFeedback({ tipo: "erro", msg: err.message });
    } finally {
      setSalvandoCurso(false);
    }
  }

  const termoBusca = (busca || searchQuery).toLowerCase();

  const filtrados = cursos.filter(c => {
    const matchMod =
      filtroModalidade === "Todos" ||
      (c.modalidade || "").toLowerCase() === filtroModalidade.toLowerCase();
    const matchBusca =
      c.titulo.toLowerCase().includes(termoBusca) ||
      c.descricao.toLowerCase().includes(termoBusca);
    return matchMod && matchBusca;
  });

  return (
    <div className="min-h-screen" style={{ background: "#f0f4f9" }}>
      <NavBar active="cursos" onNavigate={onNavigate} searchQuery={searchQuery} onSearchChange={onSearchChange} />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left - course grid */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Outfit, sans-serif" }}>
                  Cursos e Capacitações · FAETERJ Barra Mansa
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  Cursos e recursos compartilhados para a comunidade acadêmica da FAETERJ
                </p>
              </div>
            </div>

            {/* Filtros */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                type="text"
                placeholder="Buscar curso por título ou tema..."
                value={busca}
                onChange={e => setBusca(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
              />
              <div className="flex bg-white rounded-xl p-1 border border-gray-200 gap-1">
                {["Todos", "Presencial", "EAD", "Hibrido"].map(mod => (
                  <button
                    key={mod}
                    onClick={() => setFiltroModalidade(mod)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      filtroModalidade === mod
                        ? "bg-[#0f4c81] text-white"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <div
                className={`mb-5 p-3.5 rounded-xl text-sm border ${
                  feedback.tipo === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {feedback.msg}
              </div>
            )}

            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center text-gray-500 text-sm">
                Carregando cursos disponíveis...
              </div>
            ) : filtrados.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center text-gray-500 text-sm border border-gray-100">
                Nenhum curso encontrado. Utilize o painel ao lado para cadastrar o primeiro curso!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtrados.map(course => (
                  <div
                    key={course.id}
                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-sky-50 text-[#0f4c81]">
                          {course.modalidade || "Presencial"}
                        </span>
                        {course.carga_horaria && (
                          <span className="text-xs text-gray-400">⏱ {course.carga_horaria}h</span>
                        )}
                      </div>

                      <h3 className="font-bold text-gray-900 text-base mb-1.5" style={{ fontFamily: "Outfit, sans-serif" }}>
                        {course.titulo}
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed mb-4">
                        {course.descricao}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        👥 {course.total_inscritos} inscrito(s)
                      </span>
                      <button
                        onClick={() => handleInscrever(course.id)}
                        disabled={course.inscrito || inscrevendoId === course.id}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                          course.inscrito
                            ? "bg-emerald-100 text-emerald-800 cursor-default"
                            : "bg-[#0f4c81] hover:bg-[#0096d6] text-white disabled:opacity-50"
                        }`}
                      >
                        {course.inscrito
                          ? "Inscrito ✓"
                          : inscrevendoId === course.id
                          ? "Inscrevendo..."
                          : "Inscrever-se"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right - Cadastrar novo curso */}
          <div className="lg:w-80">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-32">
              <div
                className="px-6 py-4"
                style={{ background: "linear-gradient(135deg, #0f4c81 0%, #0096d6 100%)" }}
              >
                <h3 className="text-white font-semibold text-sm">Cadastrar Curso FAETERJ</h3>
                <p className="text-sky-100 text-xs mt-1">
                  Disponibilize capacitações para egressos e alunos
                </p>
              </div>

              <form onSubmit={handleCriarCurso} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Título do Curso
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Desenvolvimento Full-Stack"
                    value={novoCurso.titulo}
                    onChange={e => setNovoCurso({ ...novoCurso, titulo: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Modalidade
                    </label>
                    <select
                      value={novoCurso.modalidade}
                      onChange={e => setNovoCurso({ ...novoCurso, modalidade: e.target.value })}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                    >
                      <option value="Presencial">Presencial</option>
                      <option value="EAD">EAD</option>
                      <option value="Hibrido">Híbrido</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Carga (h)
                    </label>
                    <input
                      type="number"
                      placeholder="40"
                      value={novoCurso.carga_horaria}
                      onChange={e => setNovoCurso({ ...novoCurso, carga_horaria: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Descrição
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Conteúdo programático e detalhes..."
                    value={novoCurso.descricao}
                    onChange={e => setNovoCurso({ ...novoCurso, descricao: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={salvandoCurso}
                  className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg, #0f4c81 0%, #0096d6 100%)" }}
                >
                  {salvandoCurso ? "Publicando..." : "Publicar Curso"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}