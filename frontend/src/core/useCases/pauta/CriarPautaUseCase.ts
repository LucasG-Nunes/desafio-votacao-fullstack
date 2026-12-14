import { Pauta } from '@/core/entities/Pauta';
import type { IPautaRepository } from '@/core/ports/out/IPautaRepository';

export class CriarPautaUseCase {
  constructor(private pautaRepository: IPautaRepository) { }

  async execute(descricao: string): Promise<Pauta> {
    return await this.pautaRepository.criarPauta(descricao);
  }
}
