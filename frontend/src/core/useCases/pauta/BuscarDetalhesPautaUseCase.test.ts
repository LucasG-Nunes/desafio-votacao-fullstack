import { describe, it, expect, vi } from "vitest";
import { BuscarDetalhesPautaUseCase } from "@/core/useCases/pauta/BuscarDetalhesPautaUseCase";
import type { IPautaRepository } from "@/core/ports/out/IPautaRepository";
import { PautaDetalhe, SessaoResumo } from "@/core/entities/PautaDetalhe";

describe("BuscarDetalhesPautaUseCase", () => {
  it("deve retornar detalhes da pauta quando o ID fornecido for válido", async () => {
    // Arrange
    const pautaId = "pauta-10";
    const mockDetalhe = new PautaDetalhe(
      pautaId,
      "Pauta Teste",
      new Date(),
      new SessaoResumo("sessao-1", true, new Date())
    );
    const mockRepository = {
      buscarDetalhes: vi.fn().mockResolvedValue(mockDetalhe),
    } as unknown as IPautaRepository;
    const useCase = new BuscarDetalhesPautaUseCase(mockRepository);

    // Act
    const result = await useCase.execute(pautaId);

    // Assert
    expect(mockRepository.buscarDetalhes).toHaveBeenCalledTimes(1);
    expect(mockRepository.buscarDetalhes).toHaveBeenCalledWith(pautaId);
    expect(result).toBe(mockDetalhe);
  });

  it("deve lançar erro se o ID da pauta não for informado", async () => {
    // Arrange
    const mockRepository = {
      buscarDetalhes: vi.fn(),
    } as unknown as IPautaRepository;
    const useCase = new BuscarDetalhesPautaUseCase(mockRepository);

    // Act & Assert
    await expect(useCase.execute("")).rejects.toThrow("ID da pauta");
    expect(mockRepository.buscarDetalhes).not.toHaveBeenCalled();
  });
});

