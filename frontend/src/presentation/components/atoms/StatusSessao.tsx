import {
  ROTULOS_SESSAO,
  type SituacaoSessao,
} from "@/presentation/constants/situacaoDaSessao";

interface StatusSessaoProps {
  situacao: SituacaoSessao;
}

export function StatusSessao({ situacao }: StatusSessaoProps) {
  return (
    <span
      className={`status status-${situacao}`}
      data-testid="status-sessao"
      data-situacao={situacao}
    >
      <span className="status-ponto" aria-hidden="true" />
      {ROTULOS_SESSAO[situacao]}
    </span>
  );
}
