import { Resultado } from "@/core/entities/Resultado";

export interface IResultadoRepository {
  obterResultado(pautaId: string): Promise<Resultado>;
}
