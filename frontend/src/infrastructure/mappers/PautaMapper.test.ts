import { describe, it, expect } from "vitest";
import {
  PautaMapper,
  type PautaDTO,
  type PautaDetalheDTO,
} from "@/infrastructure/mappers/PautaMapper";
import { Pauta } from "@/core/entities/Pauta";
import { PautaDetalhe, SessaoResumo } from "@/core/entities/PautaDetalhe";

describe("PautaMapper", () => {
  describe("toDomain", () => {
    it("deve converter PautaDTO para a entidade Pauta com Date instanciada", () => {
      // Arrange
      const mockDTO: PautaDTO = {
        id: "pauta-1",
        descricao: "Aprovação do orçamento 2026",
        criadoEm: "2026-03-15T10:00:00.000Z",
      };

      // Act
      const result = PautaMapper.toDomain(mockDTO);

      // Assert
      expect(result).toBeInstanceOf(Pauta);
      expect(result.id).toBe("pauta-1");
      expect(result.descricao).toBe("Aprovação do orçamento 2026");
      expect(result.criadoEm).toBeInstanceOf(Date);
      expect(result.criadoEm.toISOString()).toBe("2026-03-15T10:00:00.000Z");
    });
  });

  describe("detalheToDomain", () => {
    it("deve converter PautaDetalheDTO com sessão existente para PautaDetalhe", () => {
      // Arrange
      const mockDTO: PautaDetalheDTO = {
        id: "pauta-2",
        descricao: "Reforma estatutária",
        criadoEm: "2026-04-01T14:00:00.000Z",
        sessao: {
          id: "sessao-99",
          aberta: true,
          dataFechamento: "2026-04-01T15:00:00.000Z",
        },
      };

      // Act
      const result = PautaMapper.detalheToDomain(mockDTO);

      // Assert
      expect(result).toBeInstanceOf(PautaDetalhe);
      expect(result.id).toBe("pauta-2");
      expect(result.descricao).toBe("Reforma estatutária");
      expect(result.criadoEm).toBeInstanceOf(Date);
      expect(result.sessao).toBeInstanceOf(SessaoResumo);
      expect(result.sessao?.id).toBe("sessao-99");
      expect(result.sessao?.aberta).toBe(true);
      expect(result.sessao?.dataFechamento).toBeInstanceOf(Date);
      expect(result.sessao?.dataFechamento.toISOString()).toBe(
        "2026-04-01T15:00:00.000Z",
      );
    });

    it("deve converter PautaDetalheDTO com sessão nula para PautaDetalhe com sessao nula", () => {
      // Arrange
      const mockDTO: PautaDetalheDTO = {
        id: "pauta-3",
        descricao: "Pauta sem sessão aberta",
        criadoEm: "2026-05-10T08:30:00.000Z",
        sessao: null,
      };

      // Act
      const result = PautaMapper.detalheToDomain(mockDTO);

      // Assert
      expect(result).toBeInstanceOf(PautaDetalhe);
      expect(result.id).toBe("pauta-3");
      expect(result.sessao).toBeNull();
    });
  });

  describe("toDTO", () => {
    it("deve converter entidade Pauta para PautaDTO com data formatada em ISO string", () => {
      // Arrange
      const pauta = new Pauta(
        "pauta-4",
        "Eleição de diretoria",
        new Date("2026-06-20T12:00:00.000Z"),
      );

      // Act
      const result = PautaMapper.toDTO(pauta);

      // Assert
      expect(result).toEqual({
        id: "pauta-4",
        descricao: "Eleição de diretoria",
        criadoEm: "2026-06-20T12:00:00.000Z",
      });
    });
  });
});
