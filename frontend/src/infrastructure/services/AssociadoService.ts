import { api } from "@/infrastructure/http/api";
import { Associado } from "@/core/entities/Associado";
import type { IAssociadoRepository } from "@/core/ports/out/IAssociadoRepository";
import {
  AssociadoMapper,
  type AssociadoDTO,
} from "@/infrastructure/mappers/AssociadoMapper";

export class AssociadoService implements IAssociadoRepository {
  async cadastrar(cpf: string): Promise<Associado> {
    const response = await api.post<AssociadoDTO>("/associado", { cpf });
    return AssociadoMapper.toDomain(response.data);
  }
}
