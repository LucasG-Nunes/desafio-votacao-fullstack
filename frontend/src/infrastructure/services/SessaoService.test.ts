import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { SessaoService } from "@/infrastructure/services/SessaoService";
import { api } from "@/infrastructure/http/api";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

vi.mock("@/infrastructure/http/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("SessaoService", () => {
  let service: SessaoService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new SessaoService();
  });

  describe("abrirSessao", () => {
    it("deve chamar POST /pautas/:pautaId/sessoes com tempoMinutos quando informado", async () => {
      // Arrange
      const pautaId = "pauta-10";
      const duracaoMinutos = 15;
      const mockDTO = {
        id: "sessao-1",
        dataAbertura: "2026-03-01T10:00:00.503512",
        dataFechamento: "2026-03-01T10:15:00.501027",
      };
      (api.post as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.abrirSessao(pautaId, duracaoMinutos);

      // Assert
      expect(api.post).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenCalledWith(`/pautas/${pautaId}/sessoes`, {
        tempoMinutos: 15,
      });
      expect(result).toBeInstanceOf(SessaoVotacao);
      expect(result.id).toBe("sessao-1");
      expect(result.pautaId).toBe(pautaId);
      expect(result.dataFechamento).toEqual(
        new Date(2026, 2, 1, 10, 15, 0, 501),
      );
    });

    it("deve chamar POST /pautas/:pautaId/sessoes com payload vazio quando duracaoMinutos não for informado", async () => {
      // Arrange
      const pautaId = "pauta-20";
      const mockDTO = {
        id: "sessao-2",
        dataAbertura: "2026-03-01T10:00:00.503512",
        dataFechamento: "2026-03-01T10:01:00.501027",
      };
      (api.post as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.abrirSessao(pautaId);

      // Assert
      expect(api.post).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenCalledWith(`/pautas/${pautaId}/sessoes`, {});
      expect(result).toBeInstanceOf(SessaoVotacao);
      expect(result.id).toBe("sessao-2");
      expect(result.pautaId).toBe(pautaId);
    });
  });
});
