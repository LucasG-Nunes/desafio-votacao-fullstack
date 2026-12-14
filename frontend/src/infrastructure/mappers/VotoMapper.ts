import { Voto } from "@/core/entities/Voto";

export interface VotoDTO {
  id: string;
  registradoEm: string;
}

export class VotoMapper {
  static toDomain(dto: VotoDTO): Voto {
    return new Voto(dto.id, new Date(dto.registradoEm));
  }
}
