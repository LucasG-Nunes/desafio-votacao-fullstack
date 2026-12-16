import { motion, type Transition } from "motion/react";
import type { Retangulo, Tamanho } from "@/utils/posicao";

interface TourSpotlightProps {
  alvo: Retangulo | null;
  tela: Tamanho;
  transicao: Transition;
  reduzido: boolean;
}

const FOLGA = 8;

export function TourSpotlight({
  alvo,
  tela,
  transicao,
  reduzido,
}: TourSpotlightProps) {
  const recorte = alvo
    ? {
        x: alvo.x - FOLGA,
        y: alvo.y - FOLGA,
        width: alvo.largura + FOLGA * 2,
        height: alvo.altura + FOLGA * 2,
      }
    : { x: tela.largura / 2, y: tela.altura / 2, width: 0, height: 0 };

  return (
    <motion.div
      className="tour-foco"
      initial={false}
      animate={recorte}
      transition={transicao}
    >
      <motion.div
        className="tour-anel"
        initial={false}
        animate={{ opacity: alvo ? 1 : 0 }}
        transition={{ duration: reduzido ? 0 : 0.2 }}
      />
    </motion.div>
  );
}
