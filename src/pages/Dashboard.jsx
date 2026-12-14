function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
export default function Dashboard({
  modoVisual,
  usarSupabase,
  alunos = [],
  treinos = [],
}) {
  const totalAlunos = alunos.length;
  const receitaMensal = alunos.reduce(
    (acc, item) => acc + (Number(item.mensalidade) || 0),
    0
  );
  const alunosAtivos = alunos.filter((item) => item.status === "Ativo").length;
  const treinosConcluidos = treinos.filter(
    (item) => item.situacao === "Concluído"
  ).length;

  const fonteTexto = usarSupabase
    ? "ligado ao Supabase"
    : modoVisual
    ? "Modo Visual (guardado no navegador)"
    : "dados locais";
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Painel da Academia</h1>
          <p>
            Acompanhamento em tempo real de alunos, planos e treinos ({fonteTexto})
          </p>
        </div>
      </div>
      <div className="grid-cards">
        <div className="card">
          <div className="stat-label">Alunos Cadastrados</div>
          <div className="stat-value">{totalAlunos}</div>
          <div className="stat-hint">Atualiza ao adicionar ou remover</div>
        </div>
        <div className="card">
          <div className="stat-label">Receita Mensal Estimada</div>
          <div className="stat-value">{formatarMoeda(receitaMensal)}</div>
          <div className="stat-hint">Soma das mensalidades ativas</div>
        </div>
        <div className="card">
          <div className="stat-label">Alunos Ativos</div>
          <div className="stat-value">{alunosAtivos}</div>
          <div className="stat-hint">Matrículas regulares</div>
        </div>
        <div className="card">
          <div className="stat-label">Treinos Concluídos</div>
          <div className="stat-value">{treinosConcluidos}</div>
          <div className="stat-hint">Registos finalizados</div>
        </div>
      </div>
      <div className="card">
        <h2 style={{ fontSize: "1.15rem", marginBottom: "14px" }}>
          Últimos Treinos Registados ({treinos.length})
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
              </tr>
            </thead>
            <tbody>
              {treinos.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: "var(--muted)" }}>
                    Nenhum treino registado ainda. Vá a <strong>Treinos</strong>{" "}
                    para adicionar.
                  </td>
                </tr>
              ) : (
                treinos.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.data_label || "Hoje"}</strong>
                    </td>
                    <td>{item.aluno_nome}</td>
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