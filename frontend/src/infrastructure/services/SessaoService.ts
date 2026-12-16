import { api } from "@/infrastructure/http/api";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";
import type { ISessaoRepository } from "@/core/ports/out/ISessaoRepository";
import {
  SessaoMapper,
  type SessaoDTO,
} from "@/infrastructure/mappers/SessaoMapper";

export class SessaoService implements ISessaoRepository {
  async abrirSessao(
    pautaId: string,
    duracaoMinutos?: number,
  ): Promise<SessaoVotacao> {
    const payload =
      duracaoMinutos !== undefined ? { tempoMinutos: duracaoMinutos } : {};
    const response = await api.post<SessaoDTO>(
      `/pautas/${pautaId}/sessoes`,
      payload,
    );
    return SessaoMapper.toDomain(response.data, pautaId);
  }
}
