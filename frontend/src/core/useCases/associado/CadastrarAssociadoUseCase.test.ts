import { describe, it, expect, vi } from "vitest";
import { CadastrarAssociadoUseCase } from "@/core/useCases/associado/CadastrarAssociadoUseCase";
import type { IAssociadoRepository } from "@/core/ports/out/IAssociadoRepository";
import { Associado } from "@/core/entities/Associado";

describe("CadastrarAssociadoUseCase", () => {
  it("deve cadastrar um associado com sucesso quando o CPF for válido", async () => {
    // Arrange
    const cpfValido = "12345678901";
    const mockAssociado = new Associado("assoc-1", cpfValido);
    const mockRepository: IAssociadoRepository = {
      cadastrar: vi.fn().mockResolvedValue(mockAssociado),
    };
    const useCase = new CadastrarAssociadoUseCase(mockRepository);

    // Act
    const result = await useCase.execute(cpfValido);

    // Assert
    expect(mockRepository.cadastrar).toHaveBeenCalledTimes(1);
    expect(mockRepository.cadastrar).toHaveBeenCalledWith(cpfValido);
    expect(result).toBe(mockAssociado);
    expect(result.cpf).toBe(cpfValido);
  });

  it("deve lançar erro se o CPF for vazio ou indefinido", async () => {
    // Arrange
    const mockRepository: IAssociadoRepository = {
      cadastrar: vi.fn(),
    };
    const useCase = new CadastrarAssociadoUseCase(mockRepository);

    // Act & Assert
    await expect(useCase.execute("")).rejects.toThrow("CPF inv");
    expect(mockRepository.cadastrar).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o CPF tiver tamanho diferente de 11 dígitos", async () => {
    // Arrange
    const mockRepository: IAssociadoRepository = {
      cadastrar: vi.fn(),
    };
    const useCase = new CadastrarAssociadoUseCase(mockRepository);

    // Act & Assert
    await expect(useCase.execute("12345")).rejects.toThrow("CPF inv");
    await expect(useCase.execute("1234567890123")).rejects.toThrow("CPF inv");
    expect(mockRepository.cadastrar).not.toHaveBeenCalled();
  });
});

