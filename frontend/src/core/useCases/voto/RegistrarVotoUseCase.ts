import { Voto } from "@/core/entities/Voto";
import type { IVotoRepository } from "@/core/ports/out/IVotoRepository";

export class RegistrarVotoUseCase {
  constructor(private readonly votoRepository: IVotoRepository) {}

  async execute(
    sessaoId: string,
    associadoId: string,
    decisao: "SIM" | "NAO",
  ): Promise<Voto> {
    if (!sessaoId || !associadoId || !decisao) {
      throw new Error("Parâmetros inválidos para registrar o voto.");
    }
    return await this.votoRepository.registrar(sessaoId, associadoId, decisao);
  }
}
