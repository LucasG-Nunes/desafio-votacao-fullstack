import { useParams, Link } from "react-router-dom";
import { usePautaDetalhes } from "@/presentation/hooks/usePautaDetalhes";
import { AbrirSessaoForm } from "@/presentation/components/organisms/AbrirSessaoForm";
import { ResultadoPanel } from "@/presentation/components/organisms/ResultadoPanel";

export function PautaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: pauta, isLoading, error } = usePautaDetalhes(id!);

  if (isLoading) return <div>Carregando...</div>;
  if (error || !pauta) return <div>Pauta não encontrada.</div>;

  return (
    <div>
      <h2>Detalhes da Pauta</h2>
      <p>
        <strong>Descrição:</strong> {pauta.descricao}
      </p>
      <p>
        <strong>Criada em:</strong> {pauta.criadoEm.toLocaleDateString()}
      </p>

      <div
        style={{
          marginTop: "32px",
          padding: "16px",
          border: "1px solid #eee",
          borderRadius: "8px",
        }}
      >
        {!pauta.sessao ? (
          <div>
            <p>Nenhuma sessão aberta para esta pauta.</p>
            <AbrirSessaoForm pautaId={pauta.id} />
          </div>
        ) : pauta.sessao.aberta ? (
          <div>
            <h3>Sessão Ativa</h3>
            <p>
              <strong>Encerramento previsto para:</strong>{" "}
              {pauta.sessao.dataFechamento.toLocaleString()}
            </p>
            <Link
              to={`/votar/${pauta.sessao.id}`}
              style={{
                display: "inline-block",
                background: "blue",
                color: "white",
                padding: "12px 24px",
                textDecoration: "none",
                borderRadius: "4px",
                marginTop: "12px",
              }}
            >
              Ir para Votação
            </Link>
          </div>
        ) : (
          <div>
            <h3 style={{ color: "gray" }}>Sessão Encerrada</h3>
            <p>
              Data de fechamento: {pauta.sessao.dataFechamento.toLocaleString()}
            </p>
            <ResultadoPanel pautaId={pauta.id} />
          </div>
        )}
      </div>
    </div>
  );
}
