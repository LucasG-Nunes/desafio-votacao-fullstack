import { describe, it, expect, vi } from "vitest";
import { CriarPautaUseCase } from "@/core/useCases/pauta/CriarPautaUseCase";
import type { IPautaRepository } from "@/core/ports/out/IPautaRepository";
import { Pauta } from "@/core/entities/Pauta";

describe("CriarPautaUseCase", () => {
  it("deve delegar a criação da pauta ao repositório e retornar a pauta criada", async () => {
    // Arrange
    const descricao = "Aprovação de novo estatuto";
    const mockPauta = new Pauta("pauta-1", descricao, new Date());
    const mockRepository = {
      criarPauta: vi.fn().mockResolvedValue(mockPauta),
    } as unknown as IPautaRepository;
    const useCase = new CriarPautaUseCase(mockRepository);

    // Act
    const result = await useCase.execute(descricao);

    // Assert
    expect(mockRepository.criarPauta).toHaveBeenCalledTimes(1);
    expect(mockRepository.criarPauta).toHaveBeenCalledWith(descricao);
    expect(result).toBe(mockPauta);
    expect(result.descricao).toBe(descricao);
  });
});

