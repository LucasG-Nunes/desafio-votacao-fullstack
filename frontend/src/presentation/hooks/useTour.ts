import { useContext } from "react";
import { TourContext, type Tour } from "@/presentation/contexts/TourContext";

export function useTour(): Tour {
  const tour = useContext(TourContext);
  if (!tour) throw new Error("useTour deve ser usado dentro de TourProvider.");
  return tour;
}
