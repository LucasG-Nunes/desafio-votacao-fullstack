import type { Transition } from "motion/react";

export const MOLA: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 30,
};

export function entradaEscalonada(indice: number) {
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { ...MOLA, delay: Math.min(indice, 8) * 0.045 },
  };
}

export const trocaDeEstado = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6, transition: { duration: 0.12 } },
  transition: MOLA,
};
