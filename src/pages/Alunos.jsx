import { useState } from "react";
function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
export default function Alunos({
  alunos = [],
  onAdicionarAluno,
  onRemoverAluno,
}) {
  const [busca, setBusca] = useState("");
  const [nome, setNome] = useState("");
  const [plano, setPlano] = useState("Mensal");
  const [objetivo, setObjetivo] = useState("Hipertrofia");
  const [mensalidade, setMensalidade] = useState("130");
  const [status, setStatus] = useState("Ativo");
  const [enviando, setEnviando] = useState(false);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!nome.trim() || enviando) return;
    setEnviando(true);
    try {
      await onAdicionarAluno({
        nome,
        plano,
        objetivo,
        mensalidade: Number(mensalidade) || 0,
        status,
      });
      setNome("");
      setPlano("Mensal");
      setObjetivo("Hipertrofia");
      setMensalidade("130");
      setStatus("Ativo");
    } finally {
      setEnviando(false);
    }
  }
  const filtrados = alunos.filter(
    (item) =>
      item.nome.toLowerCase().includes(busca.toLowerCase()) ||
      item.plano.toLowerCase().includes(busca.toLowerCase()) ||
      (item.objetivo || "").toLowerCase().includes(busca.toLowerCase())
  );
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cadastro de Alunos</h1>
          <p>Matrículas, planos, objetivos e mensalidades da academia</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>Novo Aluno</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              placeholder="Nome completo do aluno"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <select
              className="select"
              value={plano}
              onChange={(e) => setPlano(e.target.value)}
            >
              <option value="Mensal">Plano Mensal</option>
              <option value="Trimestral">Plano Trimestral</option>
              <option value="Semestral">Plano Semestral</option>
              <option value="Anual">Plano Anual</option>
            </select>
            <input
              type="text"
              className="input"
              placeholder="Objetivo (ex: Hipertrofia, Emagrecimento)"
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              className="input"
              placeholder="Mensalidade (R$)"
              value={mensalidade}
              onChange={(e) => setMensalidade(e.target.value)}
              required
            />
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Ativo">Ativo</option>
              <option value="Pendente">Pendente</option>
              <option value="Trancado">Trancado</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={enviando}>
            {enviando ? "A guardar..." : "Adicionar Aluno"}
          </button>
        </form>
      </div>
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "14px",
            flexWrap: "wrap",
          }}
        >
          <h2 style={{ fontSize: "1.05rem" }}>
            Alunos Registados ({filtrados.length})
          </h2>
          <input
            type="text"
            className="input"
            style={{ maxWidth: "300px" }}
            placeholder="Pesquisar nome, plano ou objetivo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Plano</th>
                <th>Objetivo</th>
                <th>Mensalidade</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--muted)" }}>
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              ) : (
                filtrados.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.nome}</strong>
                    </td>
                    <td>{item.plano}</td>
                    <td>{item.objetivo}</td>
                    <td>{formatarMoeda(item.mensalidade)}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.status === "Ativo"
                            ? "badge-ativo"
                            : item.status === "Pendente"
                            ? "badge-pendente"
                            : ""
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverAluno(item.id)}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}