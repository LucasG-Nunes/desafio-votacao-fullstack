import type { ReactNode } from "react";
import type { VarianteBotao } from "./Botao";
import { LinkAnimado } from "./LinkAnimado";

interface BotaoLinkProps {
  to: string;
  state?: unknown;
  variante?: VarianteBotao;
  className?: string;
  children: ReactNode;
}

export function BotaoLink({
  variante = "primario",
  className = "",
  ...props
}: BotaoLinkProps) {
  return (
    <LinkAnimado
      className={`botao botao-${variante} ${className}`}
      {...props}
    />
  );
}
