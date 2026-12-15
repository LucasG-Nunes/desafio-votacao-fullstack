import { useResultadoPauta } from "@/presentation/hooks/useResultadoPauta";

export function ResultadoPanel({ pautaId }: { pautaId: string }) {
  const { data: resultado, isLoading, error } = useResultadoPauta(pautaId);

  if (isLoading) return <div>Carregando resultados...</div>;
  if (error || !resultado)
    return (
      <div>Os resultados ainda não estão disponíveis ou ocorreu um erro.</div>
    );

  return (
    <div
      style={{ padding: "24px", border: "1px solid #ccc", marginTop: "24px" }}
    >
      <h2>Resultado da Votação</h2>
      <p>
        <strong>Votos SIM:</strong> {resultado.votosSim}
      </p>
      <p>
        <strong>Votos NÃO:</strong> {resultado.votosNao}
      </p>
      <h3
        style={{ color: resultado.resultado === "APROVADA" ? "green" : "red" }}
      >
        Situação: {resultado.resultado}
      </h3>
    </div>
  );
}
