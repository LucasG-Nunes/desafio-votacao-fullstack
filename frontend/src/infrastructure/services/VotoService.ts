import { api } from "@/infrastructure/http/api";
import { Voto } from "@/core/entities/Voto";
import type { IVotoRepository } from "@/core/ports/out/IVotoRepository";
import { VotoMapper, type VotoDTO } from "@/infrastructure/mappers/VotoMapper";

export class VotoService implements IVotoRepository {
  async registrar(
    sessaoId: string,
    associadoId: string,
    decisao: "SIM" | "NAO",
  ): Promise<Voto> {
    const response = await api.post<VotoDTO>(`/sessoes/${sessaoId}/votos`, {
      associadoId,
      decisao,
    });
    return VotoMapper.toDomain(response.data);
  }
}
