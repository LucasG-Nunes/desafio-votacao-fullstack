import { Associado } from "@/core/entities/Associado";
import type { IAssociadoRepository } from "@/core/ports/out/IAssociadoRepository";

export class CadastrarAssociadoUseCase {
  constructor(private readonly associadoRepository: IAssociadoRepository) {}

  async execute(cpf: string): Promise<Associado> {
    if (!cpf || cpf.length !== 11) {
      throw new Error("CPF inválido. Deve conter 11 dígitos numéricos.");
    }
    return await this.associadoRepository.cadastrar(cpf);
  }
}
