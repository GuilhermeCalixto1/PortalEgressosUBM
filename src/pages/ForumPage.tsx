import { useEffect, useMemo, useState } from "react";
import NavBar from "../components/NavBar";
import type { Page } from "../App";
import { useAuth } from "../contexts/AuthContext";

interface RespostaForum {
  id: string;
  conteudo: string;
  criado_em: string;
  autor_nome: string;
  autor_perfil?: string;
}

interface TopicoForum {
  id: string;
  titulo: string;
  conteudo: string;
  criado_em: string;
  autor_nome: string;
  autor_curso?: string;
  autor_perfil?: string;
  total_respostas?: number;
  respostas?: RespostaForum[];
}

interface ForumPageProps {
  onNavigate: (p: Page) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

const CORES_AVATAR = ["#0f4c81", "#0096d6", "#4a9e3a", "#b45309", "#dc2626", "#0891b2"];

function getCorAvatar(nome: string) {
  let soma = 0;
  for (let i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
  return CORES_AVATAR[soma % CORES_AVATAR.length];
}

function getIniciais(nome: string) {
  return (
    nome
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "EG"
  );
}

function formatarDataRelativa(isoDate?: string) {
  if (!isoDate) return "agora mesmo";
  const diffMin = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMin < 1) return "agora mesmo";
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  return new Date(isoDate).toLocaleDateString("pt-BR");
}

export default function ForumPage({ onNavigate, searchQuery = "", onSearchChange }: ForumPageProps) {
  const { authFetch } = useAuth();
  const [topicos, setTopicos] = useState<TopicoForum[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [topicoAbertoId, setTopicoAbertoId] = useState<string | null>(null);
  const [respostasPorTopico, setRespostasPorTopico] = useState<Record<string, RespostaForum[]>>({});
  const [textoResposta, setTextoResposta] = useState<Record<string, string>>({});
  const [enviandoRespostaId, setEnviandoRespostaId] = useState<string | null>(null);

  const carregarTopicos = async () => {
    try {
      setCarregando(true);
      setErro(null);
      const res = await authFetch("/forum/topicos");
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Não foi possível carregar as publicações do fórum.");
      }
      const data = await res.json();
      setTopicos(Array.isArray(data) ? data : data.topicos || []);
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : "Erro ao conectar com o servidor.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarTopicos();
  }, []);

  const participantes = useMemo(() => {
    const mapa = new Map<string, { name: string; course: string; avatar: string; color: string }>();
    topicos.forEach((t) => {
      const nome = t.autor_nome || "Usuário FAETERJ";
      if (!mapa.has(nome)) {
        mapa.set(nome, {
          name: nome,
          course: t.autor_curso || t.autor_perfil || "Comunidade FAETERJ",
          avatar: getIniciais(nome),
          color: getCorAvatar(nome),
        });
      }
    });
    return Array.from(mapa.values());
  }, [topicos]);

  const topicosFiltrados = useMemo(() => {
    const termo = searchQuery.trim().toLowerCase();
    if (!termo) return topicos;
    return topicos.filter(
      (t) =>
        t.titulo.toLowerCase().includes(termo) ||
        t.conteudo.toLowerCase().includes(termo) ||
        (t.autor_nome || "").toLowerCase().includes(termo)
    );
  }, [topicos, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim() || enviando) return;

    try {
      setEnviando(true);
      setErro(null);
      const res = await authFetch("/forum/topicos", {
        method: "POST",
        body: JSON.stringify({
          titulo: subject.trim(),
          conteudo: message.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erro ao publicar tópico.");
      }

      setSubmitted(true);
      setSubject("");
      setMessage("");
      await carregarTopicos();
      setTimeout(() => setSubmitted(false), 2500);
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : "Erro ao publicar.");
    } finally {
      setEnviando(false);
    }
  };

  const toggleRespostas = async (topicoId: string) => {
    if (topicoAbertoId === topicoId) {
      setTopicoAbertoId(null);
      return;
    }
    setTopicoAbertoId(topicoId);

    try {
      const res = await authFetch(`/forum/topicos/${topicoId}`);
      if (res.ok) {
        const data = await res.json();
        const lista = data.respostas || data.topico?.respostas || [];
        setRespostasPorTopico((prev) => ({ ...prev, [topicoId]: lista }));
      }
    } catch {
      // Mantém lista atual caso falhe
    }
  };

  const handleEnviarResposta = async (topicoId: string) => {
    const conteudo = (textoResposta[topicoId] || "").trim();
    if (!conteudo || enviandoRespostaId) return;

    try {
      setEnviandoRespostaId(topicoId);
      const res = await authFetch(`/forum/topicos/${topicoId}/respostas`, {
        method: "POST",
        body: JSON.stringify({ conteudo }),
      });

      if (!res.ok) throw new Error("Erro ao enviar resposta.");

      setTextoResposta((prev) => ({ ...prev, [topicoId]: "" }));
      await toggleRespostas(topicoId);
      setTopicoAbertoId(topicoId);
      await carregarTopicos();
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : "Erro ao responder tópico.");
    } finally {
      setEnviandoRespostaId(null);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "#f0f4f9" }}>
      <NavBar active="forum" onNavigate={onNavigate} searchQuery={searchQuery} onSearchChange={onSearchChange} />

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #4a9e3a, #6abf4b)" }}
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.8}>
                <path
                  strokeLinecap="round"
                  d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Outfit, sans-serif" }}>
              Fórum da Comunidade
            </h1>
          </div>
          <p className="text-gray-500 text-sm ml-13">
            Compartilhe experiências e interaja com egressos, alunos e professores da FAETERJ Barra Mansa
          </p>
        </div>

        {erro && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {erro}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Nova publicação */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div
                className="px-6 py-4 flex items-center gap-2"
                style={{ background: "linear-gradient(135deg, #0f4c81 0%, #0096d6 100%)" }}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                </svg>
                <span className="text-white font-semibold text-sm">Nova Publicação</span>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Assunto
                  </label>
                  <input
                    type="text"
                    placeholder="Título da sua publicação..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    onFocus={() => setFocusedField("subject")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={200}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                    style={{
                      borderColor: focusedField === "subject" ? "#0096d6" : "#e5e7eb",
                      boxShadow: focusedField === "subject" ? "0 0 0 3px rgba(0,150,214,0.12)" : "none",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Mensagem
                  </label>
                  <textarea
                    placeholder="Escreva sua mensagem aqui..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onFocus={() => setFocusedField("message")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={500}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all resize-none"
                    style={{
                      borderColor: focusedField === "message" ? "#0096d6" : "#e5e7eb",
                      boxShadow: focusedField === "message" ? "0 0 0 3px rgba(0,150,214,0.12)" : "none",
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{message.length}/500 caracteres</span>
                  <button
                    type="submit"
                    disabled={enviando}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                    style={{
                      background: submitted
                        ? "linear-gradient(135deg, #4a9e3a, #6abf4b)"
                        : "linear-gradient(135deg, #0f4c81 0%, #0096d6 100%)",
                    }}
                  >
                    {submitted ? "Publicado!" : enviando ? "Publicando..." : "Publicar"}
                  </button>
                </div>
              </form>
            </div>

            {/* Lista de tópicos */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wider">
                Publicações Recentes
              </h3>

              {carregando ? (
                <div className="bg-white rounded-2xl p-6 text-sm text-gray-500 border border-gray-100">
                  Carregando discussões do fórum...
                </div>
              ) : topicosFiltrados.length === 0 ? (
                <div className="bg-white rounded-2xl p-6 text-sm text-gray-500 border border-gray-100">
                  Nenhuma publicação encontrada.
                </div>
              ) : (
                topicosFiltrados.map((post) => {
                  const autor = post.autor_nome || "Usuário FAETERJ";
                  const aberto = topicoAbertoId === post.id;
                  const respostas = respostasPorTopico[post.id] || post.respostas || [];

                  return (
                    <div
                      key={post.id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: getCorAvatar(autor) }}
                        >
                          {getIniciais(autor)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-gray-800 text-sm">{autor}</span>
                            <span className="text-xs text-gray-400">{formatarDataRelativa(post.criado_em)}</span>
                          </div>
                          <div className="font-semibold text-gray-900 mt-1" style={{ fontFamily: "Outfit, sans-serif" }}>
                            {post.titulo}
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 leading-relaxed mb-4">{post.conteudo}</p>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <button
                          type="button"
                          onClick={() => toggleRespostas(post.id)}
                          className="flex items-center gap-1.5 font-medium text-[#0f4c81] hover:text-[#0096d6] transition-colors"
                        >
                          {aberto
                            ? "Ocultar respostas"
                            : `Ver / responder (${post.total_respostas ?? respostas.length})`}
                        </button>
                      </div>

                      {aberto && (
                        <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                          {respostas.length === 0 ? (
                            <p className="text-xs text-gray-400">Ainda não há respostas neste tópico.</p>
                          ) : (
                            respostas.map((resp) => (
                              <div key={resp.id} className="bg-gray-50 rounded-xl p-3 text-sm">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-semibold text-gray-800 text-xs">{resp.autor_nome}</span>
                                  <span className="text-[11px] text-gray-400">
                                    {formatarDataRelativa(resp.criado_em)}
                                  </span>
                                </div>
                                <p className="text-gray-600 text-xs leading-relaxed">{resp.conteudo}</p>
                              </div>
                            ))
                          )}

                          <div className="flex gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="Escreva uma resposta..."
                              value={textoResposta[post.id] || ""}
                              onChange={(e) =>
                                setTextoResposta((prev) => ({ ...prev, [post.id]: e.target.value }))
                              }
                              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#0096d6]"
                            />
                            <button
                              type="button"
                              disabled={enviandoRespostaId === post.id}
                              onClick={() => handleEnviarResposta(post.id)}
                              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0f4c81] hover:opacity-90 disabled:opacity-60"
                            >
                              {enviandoRespostaId === post.id ? "..." : "Responder"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Coluna direita - Participantes */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-32">
              <div
                className="px-5 py-4 flex items-center gap-2"
                style={{ background: "linear-gradient(135deg, #0f4c81 0%, #0096d6 100%)" }}
              >
                <span className="text-white font-semibold text-sm">Participantes</span>
                <span className="ml-auto bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                  {participantes.length}
                </span>
              </div>
              <div className="divide-y divide-gray-50">
                {participantes.length === 0 ? (
                  <div className="px-5 py-4 text-xs text-gray-400">Nenhum participante ativo ainda.</div>
                ) : (
                  participantes.map((p) => (
                    <div
                      key={p.name}
                      className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: p.color }}
                      >
                        {p.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-800">{p.name}</div>
                        <div className="text-xs text-gray-400">{p.course}</div>
                      </div>
                      <div className="ml-auto w-2 h-2 rounded-full bg-green-400" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}