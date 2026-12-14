import { useState } from "react";

export default function Treinos({
  alunos = [],
  treinos = [],
  onRegistrarTreino,
  onRemoverTreino,
}) {
  const [alunoNome, setAlunoNome] = useState("");
  const [ficha, setFicha] = useState("Treino A — Peito e Tríceps");
  const [seriesCarga, setSeriesCarga] = useState("4x10 • Supino + Tríceps");
  const [situacao, setSituacao] = useState("Concluído");
  const [enviando, setEnviando] = useState(false);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!alunoNome.trim() || enviando) return;
    setEnviando(true);
    try {
      await onRegistrarTreino({
        aluno_nome: alunoNome,
        ficha,
        series_carga: seriesCarga,
        situacao,
      });
      setAlunoNome("");
      setFicha("Treino A — Peito e Tríceps");
      setSeriesCarga("4x10 • Supino + Tríceps");
      setSituacao("Concluído");
    } finally {
      setEnviando(false);
    }
  }
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Fichas & Registo de Treinos</h1>
          <p>Acompanhe treinos executados, divisões de ficha e cargas</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>
          Registar Treino
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              list="lista-alunos-academia"
              placeholder="Nome do aluno"
              value={alunoNome}
              onChange={(e) => setAlunoNome(e.target.value)}
              required
            />
            <datalist id="lista-alunos-academia">
              {alunos.map((item) => (
                <option key={item.id} value={item.nome}>
                  {item.plano}
                </option>
              ))}
            </datalist>
            <input
              type="text"
              className="input"
              placeholder="Ficha ou aula (ex: Treino B — Costas e Bíceps)"
              value={ficha}
              onChange={(e) => setFicha(e.target.value)}
              required
            />
            <input
              type="text"
              className="input"
              placeholder="Séries e carga (ex: 4x12 • 30kg)"
              value={seriesCarga}
              onChange={(e) => setSeriesCarga(e.target.value)}
              required
            />
            <select
              className="select"
              value={situacao}
              onChange={(e) => setSituacao(e.target.value)}
            >
              <option value="Concluído">Concluído</option>
              <option value="Em Andamento">Em Andamento</option>
              <option value="Falta">Falta</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={enviando}>
            {enviando ? "A guardar..." : "Guardar Treino"}
          </button>
        </form>
      </div>
      <div className="card">
        <h2 style={{ fontSize: "1.05rem", marginBottom: "14px" }}>
          Histórico de Treinos ({treinos.length})
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quando</th>
                <th>Aluno</th>
                <th>Ficha / Aula</th>
                <th>Séries / Carga</th>
                <th>Situação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {treinos.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--muted)" }}>
                    Nenhum treino registado ainda.
                  </td>
                </tr>
              ) : (
                treinos.map((item) => (
                  <tr key={item.id}>
                    <td>{item.data_label || "Hoje"}</td>
                    <td>
                      <strong>{item.aluno_nome}</strong>
                    </td>
                    <td>{item.ficha}</td>
                    <td>{item.series_carga}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.situacao === "Concluído" ? "badge-ativo" : ""
                        }`}
                      >
                        {item.situacao}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverTreino(item.id)}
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