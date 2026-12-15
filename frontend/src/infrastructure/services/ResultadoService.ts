import { api } from "@/infrastructure/http/api";
import { Resultado } from "@/core/entities/Resultado";
import type { IResultadoRepository } from "@/core/ports/out/IResultadoRepository";
import {
  ResultadoMapper,
  type ResultadoDTO,
} from "@/infrastructure/mappers/ResultadoMapper";

export class ResultadoService implements IResultadoRepository {
  async obterResultado(pautaId: string): Promise<Resultado> {
    const response = await api.get<ResultadoDTO>(
      `/pautas/${pautaId}/resultados`,
    );
    return ResultadoMapper.toDomain(response.data);
  }
}
