import { Voto } from "@/core/entities/Voto";

export interface IVotoRepository {
  registrar(
    sessaoId: string,
    associadoId: string,
    decisao: "SIM" | "NAO",
  ): Promise<Voto>;
}
