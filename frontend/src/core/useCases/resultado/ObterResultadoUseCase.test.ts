import { describe, it, expect, vi } from "vitest";
import { ObterResultadoUseCase } from "@/core/useCases/resultado/ObterResultadoUseCase";
import type { IResultadoRepository } from "@/core/ports/out/IResultadoRepository";
import { Resultado } from "@/core/entities/Resultado";

describe("ObterResultadoUseCase", () => {
  it("deve obter o resultado de uma pauta através do repositório", async () => {
    // Arrange
    const pautaId = "pauta-10";
    const mockResultado = new Resultado(pautaId, "sessao-1", 10, 2, "APROVADA");
    const mockRepository = {
      obterResultado: vi.fn().mockResolvedValue(mockResultado),
    } as unknown as IResultadoRepository;
    const useCase = new ObterResultadoUseCase(mockRepository);

    // Act
    const result = await useCase.execute(pautaId);

    // Assert
    expect(mockRepository.obterResultado).toHaveBeenCalledTimes(1);
    expect(mockRepository.obterResultado).toHaveBeenCalledWith(pautaId);
    expect(result).toBe(mockResultado);
  });
});

