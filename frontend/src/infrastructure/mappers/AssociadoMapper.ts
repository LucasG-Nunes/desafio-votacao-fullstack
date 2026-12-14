import { Associado } from "@/core/entities/Associado";

export interface AssociadoDTO {
  id: string;
  cpf: string;
}

export class AssociadoMapper {
  static toDomain(dto: AssociadoDTO): Associado {
    return new Associado(dto.id, dto.cpf);
  }
}
