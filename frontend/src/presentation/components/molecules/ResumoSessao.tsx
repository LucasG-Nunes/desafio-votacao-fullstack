import { StatusSessao } from "@/presentation/components/atoms/StatusSessao";
import type { SituacaoSessao } from "@/presentation/constants/situacaoDaSessao";
import { formatarDataHora } from "@/utils/horarioDaSessao";

interface ResumoSessaoProps {
  situacao: SituacaoSessao;
  fechamento: Date | null;
}

export function ResumoSessao({ situacao, fechamento }: ResumoSessaoProps) {
  return (
    <div className="painel-topo">
      <StatusSessao situacao={situacao} />
      {fechamento && (
        <span className="suave numerico">
          {situacao === "aberta" ? "Encerra em " : "Encerrada em "}
          {formatarDataHora(fechamento)}
        </span>
      )}
    </div>
  );
}
