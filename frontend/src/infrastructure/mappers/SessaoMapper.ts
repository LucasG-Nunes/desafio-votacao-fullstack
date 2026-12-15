import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

export interface SessaoDTO {
  id: string;
  pauta_id: string;
  data_abertura: string;
  data_fechamento: string;
}

export class SessaoMapper {
  static toDomain(dto: SessaoDTO): SessaoVotacao {
    return new SessaoVotacao(
      dto.id,
      dto.pauta_id,
      new Date(dto.data_abertura),
      new Date(dto.data_fechamento),
    );
  }
}
