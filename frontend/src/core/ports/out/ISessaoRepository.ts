import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

export interface ISessaoRepository {
  abrirSessao(pautaId: string, duracaoMinutos?: number): Promise<SessaoVotacao>;
}
