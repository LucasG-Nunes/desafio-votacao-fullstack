import { describe, it, expect, vi } from "vitest";
import { AbrirSessaoUseCase } from "@/core/useCases/sessao/AbrirSessaoUseCase";
import type { ISessaoRepository } from "@/core/ports/out/ISessaoRepository";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

describe("AbrirSessaoUseCase", () => {
  it("deve abrir uma sessão com pautaId e duracaoMinutos informados", async () => {
    // Arrange
    const pautaId = "pauta-10";
    const duracaoMinutos = 30;
    const mockSessao = new SessaoVotacao(
      "sessao-1",
      pautaId,
      new Date(),
      new Date(Date.now() + 30 * 60000),
    );
    const mockRepository = {
      abrirSessao: vi.fn().mockResolvedValue(mockSessao),
    } as unknown as ISessaoRepository;
    const useCase = new AbrirSessaoUseCase(mockRepository);

    // Act
    const result = await useCase.execute(pautaId, duracaoMinutos);

    // Assert
    expect(mockRepository.abrirSessao).toHaveBeenCalledTimes(1);
    expect(mockRepository.abrirSessao).toHaveBeenCalledWith(
      pautaId,
      duracaoMinutos,
    );
    expect(result).toBe(mockSessao);
  });

  it("deve abrir uma sessão apenas com pautaId quando duração não for informada", async () => {
    // Arrange
    const pautaId = "pauta-20";
    const mockSessao = new SessaoVotacao(
      "sessao-2",
      pautaId,
      new Date(),
      new Date(Date.now() + 60000),
    );
    const mockRepository = {
      abrirSessao: vi.fn().mockResolvedValue(mockSessao),
    } as unknown as ISessaoRepository;
    const useCase = new AbrirSessaoUseCase(mockRepository);

    // Act
    const result = await useCase.execute(pautaId);

    // Assert
    expect(mockRepository.abrirSessao).toHaveBeenCalledWith(pautaId, undefined);
    expect(result).toBe(mockSessao);
  });

  it("deve lançar erro se o pautaId não for fornecido", async () => {
    // Arrange
    const mockRepository = {
      abrirSessao: vi.fn(),
    } as unknown as ISessaoRepository;
    const useCase = new AbrirSessaoUseCase(mockRepository);

    // Act & Assert
    await expect(useCase.execute("")).rejects.toThrow("O ID da pauta");
    expect(mockRepository.abrirSessao).not.toHaveBeenCalled();
  });
});
