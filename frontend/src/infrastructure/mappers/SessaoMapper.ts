import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

export interface SessaoDTO {
  id: string;
  dataAbertura: string;
  dataFechamento: string;
}

export class SessaoMapper {
  static toDomain(dto: SessaoDTO, pautaId: string): SessaoVotacao {
    return new SessaoVotacao(
      dto.id,
      pautaId,
      new Date(dto.dataAbertura),
      new Date(dto.dataFechamento),
    );
  }
}
