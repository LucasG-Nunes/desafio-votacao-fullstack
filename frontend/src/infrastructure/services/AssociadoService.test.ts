import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { AssociadoService } from "@/infrastructure/services/AssociadoService";
import { api } from "@/infrastructure/http/api";
import { Associado } from "@/core/entities/Associado";

vi.mock("@/infrastructure/http/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("AssociadoService", () => {
  let service: AssociadoService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AssociadoService();
  });

  describe("cadastrar", () => {
    it("deve enviar o payload correto para /associado e retornar a entidade Associado", async () => {
      // Arrange
      const cpf = "12345678901";
      const mockDTO = { id: "assoc-1", cpf };
      (api.post as Mock).mockResolvedValue({ data: mockDTO });

      // Act
      const result = await service.cadastrar(cpf);

      // Assert
      expect(api.post).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenCalledWith("/associado", { cpf });
      expect(result).toBeInstanceOf(Associado);
      expect(result.id).toBe("assoc-1");
      expect(result.cpf).toBe(cpf);
    });
  });
});

