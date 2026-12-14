import { Pauta } from '@/core/entities/Pauta';
import type { IPautaRepository } from '@/core/ports/out/IPautaRepository';

export class ListarPautasUseCase {
  constructor(private pautaRepository: IPautaRepository) { }

  async execute(): Promise<Pauta[]> {
    return await this.pautaRepository.listarTodas();
  }
}
