import { SessaoService } from "@/infrastructure/services/SessaoService";
import { AbrirSessaoUseCase } from "@/core/useCases/sessao/AbrirSessaoUseCase";

const sessaoService = new SessaoService();

export const makeAbrirSessaoUseCase = () => {
  return new AbrirSessaoUseCase(sessaoService);
};
