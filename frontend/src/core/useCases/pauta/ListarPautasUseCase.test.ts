import { describe, it, expect, vi } from "vitest";
import { ListarPautasUseCase } from "@/core/useCases/pauta/ListarPautasUseCase";
import type { IPautaRepository } from "@/core/ports/out/IPautaRepository";
import { Pauta } from "@/core/entities/Pauta";

describe("ListarPautasUseCase", () => {
  it("deve buscar todas as pautas através do repositório", async () => {
    // Arrange
    const mockPautas = [
      new Pauta("1", "Pauta 1", new Date()),
      new Pauta("2", "Pauta 2", new Date()),
    ];
    const mockRepository = {
      listarTodas: vi.fn().mockResolvedValue(mockPautas),
    } as unknown as IPautaRepository;
    const useCase = new ListarPautasUseCase(mockRepository);

    // Act
    const result = await useCase.execute();

    // Assert
    expect(mockRepository.listarTodas).toHaveBeenCalledTimes(1);
    expect(result).toBe(mockPautas);
    expect(result).toHaveLength(2);
  });
});

