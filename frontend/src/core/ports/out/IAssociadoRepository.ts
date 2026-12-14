import { Associado } from "@/core/entities/Associado";

export interface IAssociadoRepository {
  cadastrar(cpf: string): Promise<Associado>;
}
