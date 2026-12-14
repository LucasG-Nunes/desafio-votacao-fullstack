import { VotoService } from "@/infrastructure/services/VotoService";
import { RegistrarVotoUseCase } from "@/core/useCases/voto/RegistrarVotoUseCase";

const votoService = new VotoService();

export const makeRegistrarVotoUseCase = () => {
  return new RegistrarVotoUseCase(votoService);
};
