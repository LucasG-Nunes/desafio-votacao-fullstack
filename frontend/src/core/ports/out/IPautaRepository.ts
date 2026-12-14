import { Pauta } from "@/core/entities/Pauta";
import { PautaDetalhe } from "@/core/entities/PautaDetalhe";

export interface IPautaRepository {
  listarTodas(): Promise<Pauta[]>;
  buscarPorId(id: string): Promise<Pauta | null>;
  criarPauta(descricao: string): Promise<Pauta>;
  buscarDetalhes(id: string): Promise<PautaDetalhe>;
}
