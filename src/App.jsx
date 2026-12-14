import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Alunos from "./pages/Alunos";
import Treinos from "./pages/Treinos";
const VISUAL_MODE_KEY = "academia_modo_visual";
const ALUNOS_STORAGE_KEY = "academia_alunos_v1";
const TREINOS_STORAGE_KEY = "academia_treinos_v1";
const ALUNOS_INICIAIS = [
  {
    id: 1,
    nome: "Lucas Almeida",
    plano: "Trimestral",
    objetivo: "Hipertrofia",
    mensalidade: 120,
    status: "Ativo",
  },
  {
    id: 2,
    nome: "Beatriz Rocha",
    plano: "Mensal",
    objetivo: "Condicionamento físico",
    mensalidade: 140,
    status: "Ativo",
  },
  {
    id: 3,
    nome: "Thiago Mendes",
    plano: "Semestral",
    objetivo: "Emagrecimento",
    mensalidade: 110,
    status: "Pendente",
  },
];
const TREINOS_INICIAIS = [
  {
    id: 1,
    aluno_nome: "Lucas Almeida",
    ficha: "Treino A — Peito e Tríceps",
    series_carga: "4x10 • Supino 60kg",
    situacao: "Concluído",
    data_label: "Hoje",
  },
  {
    id: 2,
    aluno_nome: "Beatriz Rocha",
    ficha: "Treino Funcional + Cardio",
    series_carga: "30 min • Esteira + Core",
    situacao: "Concluído",
    data_label: "Hoje",
  },
];
function lerStorage(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return fallback;
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
  }
}
export default function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [modoVisual, setModoVisual] = useState(() => {
    try {
      return localStorage.getItem(VISUAL_MODE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [abaAtiva, setAbaAtiva] = useState("dashboard");
  const [alunos, setAlunos] = useState(() =>
    lerStorage(ALUNOS_STORAGE_KEY, ALUNOS_INICIAIS)
  );
  const [treinos, setTreinos] = useState(() =>
    lerStorage(TREINOS_STORAGE_KEY, TREINOS_INICIAIS)
  );
  const [carregandoDados, setCarregandoDados] = useState(false);
  const usarSupabase = Boolean(session && !modoVisual && supabase);
  useEffect(() => {
    let ativo = true;
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }
    async function verificarSessao() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (ativo) {
          setSession(data?.session ?? null);
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
      } finally {
        if (ativo) setCheckingAuth(false);
      }
    }
    verificarSessao();
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, novaSessao) => {
        if (ativo) {
          setSession(novaSessao ?? null);
        }
      }
    );
    return () => {
      ativo = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!session && !modoVisual) return;
    let ativo = true;
    async function carregarDados() {
      if (!usarSupabase) {
        setAlunos(lerStorage(ALUNOS_STORAGE_KEY, ALUNOS_INICIAIS));
        setTreinos(lerStorage(TREINOS_STORAGE_KEY, TREINOS_INICIAIS));
        return;
      }
      setCarregandoDados(true);
      try {
        const [resAlunos, resTreinos] = await Promise.all([
          supabase
            .from("alunos")
            .select("id, nome, plano, objetivo, mensalidade, status")
            .order("id", { ascending: false }),
          supabase
            .from("treinos")
            .select("id, aluno_nome, ficha, series_carga, situacao, data_label")
            .order("id", { ascending: false }),
        ]);
        if (resAlunos.error) throw resAlunos.error;
        if (resTreinos.error) throw resTreinos.error;

        if (ativo) {
          setAlunos(resAlunos.data ?? []);
          setTreinos(resTreinos.data ?? []);
        }
      } catch (error) {
        console.error("Erro ao carregar dados do Supabase:", error);
      } finally {
        if (ativo) setCarregandoDados(false);
      }
    }
    carregarDados();
    return () => {
      ativo = false;
    };
  }, [session, modoVisual, usarSupabase]);
  async function adicionarAluno({ nome, plano, objetivo, mensalidade, status }) {
    const novoAluno = {
      id: Date.now(),
      nome: nome.trim(),
      plano: plano || "Mensal",
      objetivo: objetivo.trim() || "Hipertrofia",
      mensalidade: Number(mensalidade) || 0,
      status: status || "Ativo",
    };
    if (usarSupabase) {
      const { data, error } = await supabase
        .from("alunos")
        .insert({
          nome: novoAluno.nome,
          plano: novoAluno.plano,
          objetivo: novoAluno.objetivo,
          mensalidade: novoAluno.mensalidade,
          status: novoAluno.status,
        })
        .select("id, nome, plano, objetivo, mensalidade, status")
        .single();
      if (error) {
        console.error("Erro ao guardar aluno:", error);
        return;
      }
      setAlunos((prev) => [data, ...prev]);
      return;
    }
    setAlunos((prev) => {
      const atualizado = [novoAluno, ...prev];
      salvarStorage(ALUNOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  async function removerAluno(id) {
    if (usarSupabase) {
      const { error } = await supabase.from("alunos").delete().eq("id", id);
      if (error) {
        console.error("Erro ao remover aluno:", error);
        return;
      }
      setAlunos((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    setAlunos((prev) => {
      const atualizado = prev.filter((item) => item.id !== id);
      salvarStorage(ALUNOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }

  async function registrarTreino({
    aluno_nome,
    ficha,
    series_carga,
    situacao,
  }) {
    const novoTreino = {
      id: Date.now(),
      aluno_nome: aluno_nome.trim(),
      ficha: ficha.trim() || "Treino Geral",
      series_carga: series_carga.trim() || "3x12",
      situacao: situacao || "Concluído",
      data_label: "Agora",
    };
    if (usarSupabase) {
      const { data, error } = await supabase
        .from("treinos")
        .insert({
          aluno_nome: novoTreino.aluno_nome,
          ficha: novoTreino.ficha,
          series_carga: novoTreino.series_carga,
          situacao: novoTreino.situacao,
          data_label: novoTreino.data_label,
        })
        .select("id, aluno_nome, ficha, series_carga, situacao, data_label")
        .single();
      if (error) {
        console.error("Erro ao registar treino:", error);
        return;
      }
      setTreinos((prev) => [data, ...prev]);
      return;
    }
    setTreinos((prev) => {
      const atualizado = [novoTreino, ...prev];
      salvarStorage(TREINOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  async function removerTreino(id) {
    if (usarSupabase) {
      const { error } = await supabase.from("treinos").delete().eq("id", id);
      if (error) {
        console.error("Erro ao remover treino:", error);
        return;
      }
      setTreinos((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setTreinos((prev) => {
      const atualizado = prev.filter((item) => item.id !== id);
      salvarStorage(TREINOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  function ativarModoVisual() {
    try {
      localStorage.setItem(VISUAL_MODE_KEY, "true");
    } catch {
    }
    setModoVisual(true);
  }
  async function sair() {
    try {
      localStorage.removeItem(VISUAL_MODE_KEY);
    } catch {
    }
    setModoVisual(false);

    if (supabase && session) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }
  if (checkingAuth) {
    return <div className="loading-screen">A carregar sistema da academia...</div>;
  }
  if (!session && !modoVisual) {
    return <Login onEntrarModoVisual={ativarModoVisual} />;
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-badge">GYM</div>
            <div>
              <div className="brand-title">Academia Pro</div>
              <div className="brand-sub">Alunos & Treinos</div>
            </div>
          </div>
          <nav className="nav-list">
            <button
              className={`nav-btn ${abaAtiva === "dashboard" ? "active" : ""}`}
              onClick={() => setAbaAtiva("dashboard")}
            >
              Painel Geral
            </button>
            <button
              className={`nav-btn ${abaAtiva === "alunos" ? "active" : ""}`}
              onClick={() => setAbaAtiva("alunos")}
            >
              Alunos
            </button>
            <button
              className={`nav-btn ${abaAtiva === "treinos" ? "active" : ""}`}
              onClick={() => setAbaAtiva("treinos")}
            >
              Treinos
            </button>
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="mode-pill">
            {modoVisual
              ? "Modo Visual Ativo"
              : usarSupabase
              ? session?.user?.email
              : "Sem .env (Modo Local)"}
          </div>
          <button className="logout-btn" onClick={sair}>
            Terminar sessão
          </button>
        </div>
      </aside>
      <main className="main-area">
        {carregandoDados && (
          <div
            style={{
              marginBottom: "14px",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "var(--primary-dark)",
            }}
          >
            A sincronizar dados com o Supabase...
          </div>
        )}
        {abaAtiva === "dashboard" && (
          <Dashboard
            modoVisual={modoVisual}
            usarSupabase={usarSupabase}
            alunos={alunos}
            treinos={treinos}
          />
        )}
        {abaAtiva === "alunos" && (
          <Alunos
            alunos={alunos}
            onAdicionarAluno={adicionarAluno}
            onRemoverAluno={removerAluno}
          />
        )}
        {abaAtiva === "treinos" && (
          <Treinos
            alunos={alunos}
            treinos={treinos}
            onRegistrarTreino={registrarTreino}
            onRemoverTreino={removerTreino}
          />
        )}
      </main>
    </div>
  );
}