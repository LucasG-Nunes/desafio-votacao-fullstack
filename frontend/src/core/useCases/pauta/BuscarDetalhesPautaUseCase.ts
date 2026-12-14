import type { IPautaRepository } from "@/core/ports/out/IPautaRepository";
import { PautaDetalhe } from "@/core/entities/PautaDetalhe";

export class BuscarDetalhesPautaUseCase {
  constructor(private readonly pautaRepository: IPautaRepository) {}

  async execute(id: string): Promise<PautaDetalhe> {
    if (!id) throw new Error("ID da pauta é obrigatório");
    return await this.pautaRepository.buscarDetalhes(id);
  }
}
