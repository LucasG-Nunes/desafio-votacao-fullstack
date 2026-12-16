import type { MouseEvent, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { MOLA } from "@/presentation/utils/movimento";

export type VarianteBotao = "primario" | "secundario" | "discreto";

interface BotaoProps extends HTMLMotionProps<"button"> {
  variante?: VarianteBotao;
  carregando?: boolean;
  children: ReactNode;
}

export function Botao({
  variante = "primario",
  carregando = false,
  className = "",
  onClick,
  children,
  ...props
}: BotaoProps) {
  const aoClicar = (evento: MouseEvent<HTMLButtonElement>) => {
    if (carregando) evento.preventDefault();
    else onClick?.(evento);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      transition={MOLA}
      className={`botao botao-${variante} ${className}`}
      aria-disabled={carregando}
      aria-busy={carregando}
      onClick={aoClicar}
      {...props}
    >
      {carregando && <LoaderCircle {...ICONE_DECORATIVO} className="girando" />}
      {children}
    </motion.button>
  );
}
