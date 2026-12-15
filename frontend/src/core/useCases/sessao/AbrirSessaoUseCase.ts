import { SessaoVotacao } from "@/core/entities/SessaoVotacao";
import type { ISessaoRepository } from "@/core/ports/out/ISessaoRepository";

export class AbrirSessaoUseCase {
  constructor(private readonly sessaoRepository: ISessaoRepository) {}

  async execute(
    pautaId: string,
    duracaoMinutos?: number,
  ): Promise<SessaoVotacao> {
    if (!pautaId) {
      throw new Error("O ID da pauta é obrigatório para abrir uma sessão.");
    }
    return await this.sessaoRepository.abrirSessao(pautaId, duracaoMinutos);
  }
}
