import { describe, it, expect } from "vitest";
import {
  SessaoMapper,
  type SessaoDTO,
} from "@/infrastructure/mappers/SessaoMapper";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

describe("SessaoMapper", () => {
  it("deve converter SessaoDTO (snake_case) para a entidade SessaoVotacao (camelCase) com datas válidas", () => {
    // Arrange
    const mockDTO: SessaoDTO = {
      id: "sessao-300",
      pauta_id: "pauta-100",
      data_abertura: "2026-07-01T09:00:00.000Z",
      data_fechamento: "2026-07-01T09:15:00.000Z",
    };

    // Act
    const result = SessaoMapper.toDomain(mockDTO);

    // Assert
    expect(result).toBeInstanceOf(SessaoVotacao);
    expect(result.id).toBe("sessao-300");
    expect(result.pautaId).toBe("pauta-100");
    expect(result.dataAbertura).toBeInstanceOf(Date);
    expect(result.dataAbertura.toISOString()).toBe("2026-07-01T09:00:00.000Z");
    expect(result.dataFechamento).toBeInstanceOf(Date);
    expect(result.dataFechamento.toISOString()).toBe(
      "2026-07-01T09:15:00.000Z",
    );
  });
});
