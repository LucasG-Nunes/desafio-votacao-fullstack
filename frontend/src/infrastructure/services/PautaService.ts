import { Pauta } from '@/core/entities/Pauta';
import { PautaDetalhe } from '@/core/entities/PautaDetalhe';
import type { IPautaRepository } from '@/core/ports/out/IPautaRepository';
import { api } from '@/infrastructure/http/api';
import { PautaMapper, type PautaDTO, type PautaDetalheDTO } from '@/infrastructure/mappers/PautaMapper';

export class PautaService implements IPautaRepository {
  async listarTodas(): Promise<Pauta[]> {
    const response = await api.get<PautaDTO[]>('/pautas');
    return response.data.map(PautaMapper.toDomain);
  }

  async buscarPorId(id: string): Promise<Pauta | null> {
    try {
      const response = await api.get<PautaDTO>(`/pautas/${id}`);
      return PautaMapper.toDomain(response.data);
    } catch (error) {
      return null;
    }
  }

  async buscarDetalhes(id: string): Promise<PautaDetalhe> {
    console.log(id)
    const response = await api.get<PautaDetalheDTO>(`/pautas/${id}`);
    return PautaMapper.detalheToDomain(response.data);
  }

  async criarPauta(descricao: string): Promise<Pauta> {
    const response = await api.post<PautaDTO>('/pautas', { descricao });
    return PautaMapper.toDomain(response.data);
  }
}
