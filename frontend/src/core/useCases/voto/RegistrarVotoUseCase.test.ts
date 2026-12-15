import { describe, it, expect, vi } from "vitest";
import { RegistrarVotoUseCase } from "@/core/useCases/voto/RegistrarVotoUseCase";
import type { IVotoRepository } from "@/core/ports/out/IVotoRepository";
import { Voto } from "@/core/entities/Voto";

describe("RegistrarVotoUseCase", () => {
  it("deve registrar o voto com sucesso quando todos os parâmetros forem válidos", async () => {
    // Arrange
    const sessaoId = "sessao-10";
    const associadoId = "assoc-20";
    const decisao: "SIM" | "NAO" = "SIM";
    const mockVoto = new Voto("voto-1", new Date());
    const mockRepository = {
      registrar: vi.fn().mockResolvedValue(mockVoto),
    } as unknown as IVotoRepository;
    const useCase = new RegistrarVotoUseCase(mockRepository);

    // Act
    const result = await useCase.execute(sessaoId, associadoId, decisao);

    // Assert
    expect(mockRepository.registrar).toHaveBeenCalledTimes(1);
    expect(mockRepository.registrar).toHaveBeenCalledWith(
      sessaoId,
      associadoId,
      decisao,
    );
    expect(result).toBe(mockVoto);
  });

  it("deve lançar erro quando algum dos parâmetros obrigatórios for vazio", async () => {
    // Arrange
    const mockRepository = {
      registrar: vi.fn(),
    } as unknown as IVotoRepository;
    const useCase = new RegistrarVotoUseCase(mockRepository);

    // Act & Assert
    await expect(useCase.execute("", "assoc-1", "SIM")).rejects.toThrow(
      "Parâmetros inválidos",
    );
    await expect(useCase.execute("sessao-1", "", "SIM")).rejects.toThrow(
      "Parâmetros inválidos",
    );
    await expect(
      useCase.execute("sessao-1", "assoc-1", "" as unknown as "SIM"),
    ).rejects.toThrow("Parâmetros inválidos");
    expect(mockRepository.registrar).not.toHaveBeenCalled();
  });
});
