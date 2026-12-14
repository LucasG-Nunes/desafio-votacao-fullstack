import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { ResultadoService } from "@/infrastructure/services/ResultadoService";
import { api } from "@/infrastructure/http/api";
import { Resultado } from "@/core/entities/Resultado";

vi.mock("@/infrastructure/http/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("ResultadoService", () => {
  let service: ResultadoService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ResultadoService();
  });

  describe("obterResultado", () => {
    it("deve chamar GET /pautas/:pautaId/resultados e retornar a entidade Resultado mapeada", async () => {
      // Arrange
      const pautaId = "pauta-55";
      const mockDTO = {
        pautaId,
        sessaoId: "sessao-88",
        votosSim: 20,
        votosNao: 5,
        resultado: "APROVADA",
      };
      (api.get as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.obterResultado(pautaId);

      // Assert
      expect(api.get).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledWith(`/pautas/${pautaId}/resultados`);
      expect(result).toBeInstanceOf(Resultado);
      expect(result.pautaId).toBe(pautaId);
      expect(result.sessaoId).toBe("sessao-88");
      expect(result.votosSim).toBe(20);
      expect(result.votosNao).toBe(5);
      expect(result.resultado).toBe("APROVADA");
    });
  });
});

