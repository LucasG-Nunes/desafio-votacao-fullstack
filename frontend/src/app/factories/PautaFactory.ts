import { PautaService } from "@/infrastructure/services/PautaService";
import { CriarPautaUseCase } from "@/core/useCases/pauta/CriarPautaUseCase";
import { ListarPautasUseCase } from "@/core/useCases/pauta/ListarPautasUseCase";
import { BuscarDetalhesPautaUseCase } from "@/core/useCases/pauta/BuscarDetalhesPautaUseCase";

const pautaService = new PautaService();

export const makeCriarPautaUseCase = () => new CriarPautaUseCase(pautaService);
export const makeListarPautasUseCase = () =>
  new ListarPautasUseCase(pautaService);
export const makeBuscarDetalhesPautaUseCase = () =>
  new BuscarDetalhesPautaUseCase(pautaService);
