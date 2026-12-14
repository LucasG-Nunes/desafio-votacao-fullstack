import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { VotoService } from "@/infrastructure/services/VotoService";
import { api } from "@/infrastructure/http/api";
import { Voto } from "@/core/entities/Voto";

vi.mock("@/infrastructure/http/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("VotoService", () => {
  let service: VotoService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new VotoService();
  });

  describe("registrar", () => {
    it("deve chamar POST /sessoes/:sessaoId/votos com o payload correto e retornar a entidade Voto", async () => {
      // Arrange
      const sessaoId = "sessao-99";
      const associadoId = "assoc-88";
      const decisao: "SIM" | "NAO" = "SIM";
      const mockDTO = {
        id: "voto-1",
        registradoEm: "2026-04-01T12:00:00.000Z",
      };
      (api.post as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.registrar(sessaoId, associadoId, decisao);

      // Assert
      expect(api.post).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenCalledWith(`/sessoes/${sessaoId}/votos`, {
        associadoId,
        decisao,
      });
      expect(result).toBeInstanceOf(Voto);
      expect(result.id).toBe("voto-1");
      expect(result.registradoEm).toBeInstanceOf(Date);
    });
  });
});

