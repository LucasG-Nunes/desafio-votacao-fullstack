import { Pauta } from "@/core/entities/Pauta";
import { PautaDetalhe, SessaoResumo } from "@/core/entities/PautaDetalhe";

export interface PautaDTO {
  id: string;
  descricao: string;
  criadoEm: string;
}

export interface PautaDetalheDTO {
  id: string;
  descricao: string;
  criadoEm: string;
  sessao: {
    id: string;
    aberta: boolean;
    dataFechamento: string;
  } | null;
}

export class PautaMapper {
  static toDomain(dto: PautaDTO): Pauta {
    return new Pauta(dto.id, dto.descricao, new Date(dto.criadoEm));
  }

  static detalheToDomain(dto: PautaDetalheDTO): PautaDetalhe {
    const sessao = dto.sessao
      ? new SessaoResumo(
          dto.sessao.id,
          dto.sessao.aberta,
          new Date(dto.sessao.dataFechamento),
        )
      : null;
    return new PautaDetalhe(
      dto.id,
      dto.descricao,
      new Date(dto.criadoEm),
      sessao,
    );
  }

  static toDTO(pauta: Pauta): PautaDTO {
    return {
      id: pauta.id,
      descricao: pauta.descricao,
      criadoEm: pauta.criadoEm.toISOString(),
    };
  }
}
