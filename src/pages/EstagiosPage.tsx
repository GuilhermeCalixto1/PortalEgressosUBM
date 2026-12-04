import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import type { Page } from "../App";
import { useAuth } from "../contexts/AuthContext";

interface Estagio {
  id: string;
  titulo: string;
  empresa: string;
  local_ou_modelo: string | null;
  descricao: string;
  requisitos: string | null;
  autor_nome?: string | null;
  criado_em: string;
}

interface EstagiosPageProps {
  onNavigate: (p: Page) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

const FILTER_OPTIONS = ["Todos", "Presencial", "Híbrido", "Remoto"];

export default function EstagiosPage({ onNavigate, searchQuery = "", onSearchChange }: EstagiosPageProps) {
  const { authFetch } = useAuth();
  const [vagas, setVagas] = useState<Estagio[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState<string[]>([]);
  const [candidatadas, setCandidatadas] = useState<string[]>([]);
  const [filter, setFilter] = useState("Todos");
  const [busca, setBusca] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState<string | null>(null);
  const [novaVaga, setNovaVaga] = useState({
    titulo: "",
    empresa: "",
    local_ou_modelo: "Presencial",
    descricao: "",
    requisitos: "",
  });

  useEffect(() => {
    carregarEstagios();
  }, []);

  async function carregarEstagios() {
    setLoading(true);
    try {
      const res = await authFetch("/estagios");
      const data = await res.json();
      if (res.ok) {
        setVagas(data.estagios || []);
      }
    } catch (err) {
      console.error("Erro ao carregar vagas:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCadastrarVaga(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErroModal(null);

    try {
      const res = await authFetch("/estagios", {
        method: "POST",
        body: JSON.stringify(novaVaga),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao cadastrar vaga.");

      setVagas(prev => [data.estagio, ...prev]);
      setModalAberto(false);
      setNovaVaga({
        titulo: "",
        empresa: "",
        local_ou_modelo: "Presencial",
        descricao: "",
        requisitos: "",
      });
    } catch (err: any) {
      setErroModal(err.message);
    } finally {
      setSalvando(false);
    }
  }

  const toggleSave = (id: string) => {
    setSaved(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  };

  const termoBusca = (busca || searchQuery).toLowerCase();

  const filtered = vagas.filter(v => {
    const matchFilter =
      filter === "Todos" ||
      (v.local_ou_modelo || "").toLowerCase().includes(filter.toLowerCase());
    const matchBusca =
      v.titulo.toLowerCase().includes(termoBusca) ||
      v.empresa.toLowerCase().includes(termoBusca) ||
      v.descricao.toLowerCase().includes(termoBusca);
    return matchFilter && matchBusca;
  });

  return (
    <div className="min-h-screen" style={{ background: "#f0f4f9" }}>
      <NavBar active="estagios" onNavigate={onNavigate} searchQuery={searchQuery} onSearchChange={onSearchChange} />

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Outfit, sans-serif" }}>
              Estágios e Vagas · FAETERJ Barra Mansa
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {filtered.length} oportunidade(s) disponível(is) na rede de egressos da FAETERJ
            </p>
          </div>

          <button
            onClick={() => setModalAberto(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0f4c81] hover:bg-[#0096d6] shadow-sm transition-all"
          >
            + Cadastrar Nova Vaga
          </button>
        </div>

        {/* Busca + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="text"
            placeholder="Filtrar por cargo ou empresa..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
          />

          <div className="flex bg-white rounded-xl p-1 border border-gray-100 shadow-sm gap-1">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === opt
                    ? "text-white shadow"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                style={
                  filter === opt
                    ? { background: "linear-gradient(135deg, #0f4c81, #0096d6)" }
                    : {}
                }
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-500 text-sm">
            Carregando vagas...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-14 text-center text-gray-400 border border-gray-100">
            <p className="font-medium text-gray-600">Nenhuma vaga encontrada</p>
            <p className="text-xs mt-1">Clique em "+ Cadastrar Nova Vaga" para publicar uma oportunidade.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(vaga => {
              const jaCandidatou = candidatadas.includes(vaga.id);
              return (
                <div
                  key={vaga.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#0f4c81] to-[#0096d6]" />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm bg-[#0f4c81]">
                          {vaga.empresa.charAt(0).toUpperCase()}
                        </div>
                        <button
                          onClick={() => toggleSave(vaga.id)}
                          className="transition-colors"
                          style={{ color: saved.includes(vaga.id) ? "#0096d6" : "#d1d5db" }}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill={saved.includes(vaga.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                          </svg>
                        </button>
                      </div>

                      <h3 className="font-bold text-gray-900 text-sm leading-snug mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>
                        {vaga.titulo}
                      </h3>
                      <p className="text-xs font-medium text-[#0096d6] mb-3">{vaga.empresa}</p>

                      <div className="text-xs text-gray-500 mb-3">
                        📍 {vaga.local_ou_modelo || "Presencial · Barra Mansa / RJ"}
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed mb-3">{vaga.descricao}</p>

                      {vaga.requisitos && (
                        <div className="p-2.5 rounded-xl bg-gray-50 text-[11px] text-gray-600">
                          <strong>Requisitos:</strong> {vaga.requisitos}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-[11px] text-gray-400">
                      {new Date(vaga.criado_em).toLocaleDateString("pt-BR")}
                    </span>
                    <button
                      onClick={() => setCandidatadas(prev => [...prev, vaga.id])}
                      disabled={jaCandidatou}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                        jaCandidatou
                          ? "bg-emerald-100 text-emerald-800 cursor-default"
                          : "bg-[#0f4c81] hover:bg-[#0096d6] text-white"
                      }`}
                    >
                      {jaCandidatou ? "Interesse Enviado ✓" : "Candidatar-se"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal de Cadastro de Nova Vaga */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-[#0f4c81]">Divulgar Nova Vaga · FAETERJ BM</h2>
              <button
                onClick={() => setModalAberto(false)}
                className="text-gray-400 hover:text-gray-700 font-bold"
              >
                ✕
              </button>
            </div>

            {erroModal && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{erroModal}</div>
            )}

            <form onSubmit={handleCadastrarVaga} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Título da Vaga</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Estagiário de Sistemas para Internet"
                  value={novaVaga.titulo}
                  onChange={e => setNovaVaga({ ...novaVaga, titulo: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Empresa</label>
                  <input
                    type="text"
                    required
                    placeholder="Nome da empresa"
                    value={novaVaga.empresa}
                    onChange={e => setNovaVaga({ ...novaVaga, empresa: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Modelo / Local</label>
                  <select
                    value={novaVaga.local_ou_modelo}
                    onChange={e => setNovaVaga({ ...novaVaga, local_ou_modelo: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                  >
                    <option value="Presencial">Presencial</option>
                    <option value="Híbrido">Híbrido</option>
                    <option value="Remoto">Remoto</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Descrição da Vaga</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Atividades, horário, bolsa ou salário..."
                  value={novaVaga.descricao}
                  onChange={e => setNovaVaga({ ...novaVaga, descricao: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Requisitos (opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: React, TypeScript, SQL..."
                  value={novaVaga.requisitos}
                  onChange={e => setNovaVaga({ ...novaVaga, requisitos: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#0096d6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0f4c81] hover:bg-[#0096d6] rounded-xl disabled:opacity-50"
                >
                  {salvando ? "Salvando..." : "Publicar Vaga"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}