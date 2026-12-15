import { Resultado } from "@/core/entities/Resultado";

export interface ResultadoDTO {
  pautaId: string;
  sessaoId: string;
  votosSim: number;
  votosNao: number;
  resultado: string;
}

export class ResultadoMapper {
  static toDomain(dto: ResultadoDTO): Resultado {
    return new Resultado(
      dto.pautaId,
      dto.sessaoId,
      dto.votosSim,
      dto.votosNao,
      dto.resultado,
    );
  }
}
