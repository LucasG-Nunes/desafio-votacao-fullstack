import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { PautaService } from "@/infrastructure/services/PautaService";
import { api } from "@/infrastructure/http/api";
import { Pauta } from "@/core/entities/Pauta";
import { PautaDetalhe } from "@/core/entities/PautaDetalhe";

vi.mock("@/infrastructure/http/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("PautaService", () => {
  let service: PautaService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new PautaService();
  });

  describe("listarTodas", () => {
    it("deve chamar a rota GET /pautas e retornar array de Pauta mapeado", async () => {
      // Arrange
      const mockDTOs = [
        { id: "1", descricao: "Pauta 1", criadoEm: "2026-01-01T00:00:00.000Z" },
        { id: "2", descricao: "Pauta 2", criadoEm: "2026-01-02T00:00:00.000Z" },
      ];
      (api.get as Mock).mockResolvedValue({ data: mockDTOs });

      // Act
      const result = await service.listarTodas();

      // Assert
      expect(api.get).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledWith("/pautas");
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Pauta);
      expect(result[0].id).toBe("1");
      expect(result[1]).toBeInstanceOf(Pauta);
      expect(result[1].id).toBe("2");
    });
  });

  describe("buscarPorId", () => {
    it("deve chamar GET /pautas/:id e retornar Pauta mapeada com sucesso", async () => {
      // Arrange
      const pautaId = "pauta-10";
      const mockDTO = {
        id: pautaId,
        descricao: "Pauta Detalhada",
        criadoEm: "2026-01-01T00:00:00.000Z",
      };
      (api.get as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.buscarPorId(pautaId);

      // Assert
      expect(api.get).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledWith(`/pautas/${pautaId}`);
      expect(result).toBeInstanceOf(Pauta);
      expect(result?.id).toBe(pautaId);
      expect(result?.descricao).toBe("Pauta Detalhada");
    });

    it("deve retornar null quando a requisição falhar", async () => {
      // Arrange
      const pautaId = "pauta-inexistente";
      (api.get as Mock).mockRejectedValue(new Error("Not found"));

      // Act
      const result = await service.buscarPorId(pautaId);

      // Assert
      expect(api.get).toHaveBeenCalledWith(`/pautas/${pautaId}`);
      expect(result).toBeNull();
    });
  });

  describe("buscarDetalhes", () => {
    it("deve chamar GET /pautas/:id e retornar a entidade PautaDetalhe mapeada", async () => {
      // Arrange
      const pautaId = "pauta-20";
      const mockDTO = {
        id: pautaId,
        descricao: "Pauta com Sessao",
        criadoEm: "2026-01-01T00:00:00.000Z",
        sessao: {
          id: "sessao-1",
          aberta: true,
          dataFechamento: "2026-01-01T01:00:00.000Z",
        },
      };
      (api.get as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.buscarDetalhes(pautaId);

      // Assert
      expect(api.get).toHaveBeenCalledTimes(1);
      expect(api.get).toHaveBeenCalledWith(`/pautas/${pautaId}`);
      expect(result).toBeInstanceOf(PautaDetalhe);
      expect(result.id).toBe(pautaId);
      expect(result.sessao?.id).toBe("sessao-1");
      expect(result.sessao?.aberta).toBe(true);
    });
  });

  describe("criarPauta", () => {
    it("deve chamar POST /pautas com a descricao informada e retornar Pauta mapeada", async () => {
      // Arrange
      const descricao = "Nova pauta para votação";
      const mockDTO = {
        id: "pauta-new",
        descricao,
        criadoEm: "2026-02-01T10:00:00.000Z",
      };
      (api.post as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.criarPauta(descricao);

      // Assert
      expect(api.post).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenCalledWith("/pautas", { descricao });
      expect(result).toBeInstanceOf(Pauta);
      expect(result.id).toBe("pauta-new");
      expect(result.descricao).toBe(descricao);
    });
  });
});
