import { ChevronRight } from "lucide-react";
import type { Pauta } from "@/core/entities/Pauta";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { LinkAnimado } from "@/presentation/components/atoms/LinkAnimado";
import { formatarData } from "@/utils/horarioDaSessao";

interface CartaoPautaProps {
  pauta: Pauta;
  "data-tour"?: string;
}

export function CartaoPauta({ pauta, ...props }: CartaoPautaProps) {
  return (
    <LinkAnimado
      to={`/pautas/${pauta.id}`}
      className="cartao-pauta"
      data-testid="cartao-pauta"
      {...props}
    >
      <span>
        <strong>{pauta.descricao}</strong>
        <small>Criada em {formatarData(pauta.criadoEm)}</small>
      </span>
      <ChevronRight {...ICONE_DECORATIVO} />
    </LinkAnimado>
  );
}
