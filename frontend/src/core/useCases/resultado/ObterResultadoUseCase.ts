import { Resultado } from "@/core/entities/Resultado";
import type { IResultadoRepository } from "@/core/ports/out/IResultadoRepository";

export class ObterResultadoUseCase {
  constructor(private readonly resultadoRepository: IResultadoRepository) {}

  async execute(pautaId: string): Promise<Resultado> {
    return await this.resultadoRepository.obterResultado(pautaId);
  }
}
