import { createContext } from "react";
import type { PassoTour } from "@/presentation/constants/passosDoTour";

export interface Tour {
  aberto: boolean;
  passo: PassoTour;
  indice: number;
  total: number;
  abrir: () => void;
  fechar: () => void;
  anterior: () => void;
  proximo: () => void;
}

export const TourContext = createContext<Tour | null>(null);
