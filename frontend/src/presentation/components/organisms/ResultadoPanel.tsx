import { useResultadoPauta } from "@/presentation/hooks/useResultadoPauta";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { LinhaApuracao } from "@/presentation/components/molecules/LinhaApuracao";
import { ConteudoCarregando } from "@/presentation/components/molecules/ConteudoCarregando";

const TITULOS: Record<string, string> = {
  APROVADA: "Pauta aprovada",
  REJEITADA: "Pauta rejeitada",
  EMPATADA: "Votação empatada",
};

export function ResultadoPanel({ pautaId }: { pautaId: string }) {
  const { data: resultado, isLoading, error } = useResultadoPauta(pautaId);

  if (isLoading)
    return (
      <ConteudoCarregando
        rotulo="Carregando resultados..."
        className="pilha"
        esqueletos={[
          { altura: 36, largura: "60%" },
          { altura: 42 },
          { altura: 42 },
        ]}
      />
    );
  if (error || !resultado)
    return (
      <Alerta tipo="erro">
        Os resultados ainda não estão disponíveis ou ocorreu um erro.
      </Alerta>
    );

  const total = resultado.votosSim + resultado.votosNao;

  return (
    <div className="pilha" data-testid="painel-resultado">
      <div>
        <h2
          data-testid="resultado-situacao"
          className="apuracao-situacao"
          data-resultado={resultado.resultado}
        >
          {TITULOS[resultado.resultado] ?? resultado.resultado}
        </h2>
        <p className="suave numerico">
          {total === 0
            ? "Nenhum voto foi registrado"
            : total === 1
              ? "1 voto apurado"
              : `${total} votos apurados`}
        </p>
      </div>
      <dl className="apuracao-linhas">
        <LinhaApuracao
          rotulo="SIM"
          votos={resultado.votosSim}
          total={total}
          cor="sim"
        />
        <LinhaApuracao
          rotulo="NÃO"
          votos={resultado.votosNao}
          total={total}
          cor="nao"
        />
      </dl>
    </div>
  );
}
