import { AssociadoService } from "@/infrastructure/services/AssociadoService";
import { CadastrarAssociadoUseCase } from "@/core/useCases/associado/CadastrarAssociadoUseCase";

const associadoService = new AssociadoService();

export const makeCadastrarAssociadoUseCase = () => {
  return new CadastrarAssociadoUseCase(associadoService);
};
