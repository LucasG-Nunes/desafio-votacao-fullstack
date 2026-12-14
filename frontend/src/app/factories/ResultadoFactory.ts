import { ResultadoService } from "@/infrastructure/services/ResultadoService";
import { ObterResultadoUseCase } from "@/core/useCases/resultado/ObterResultadoUseCase";

const resultadoService = new ResultadoService();

export const makeObterResultadoUseCase = () => {
  return new ObterResultadoUseCase(resultadoService);
};
