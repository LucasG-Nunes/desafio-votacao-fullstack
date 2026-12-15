import { describe, it, expect } from "vitest";
import {
  ResultadoMapper,
  type ResultadoDTO,
} from "@/infrastructure/mappers/ResultadoMapper";
import { Resultado } from "@/core/entities/Resultado";

describe("ResultadoMapper", () => {
  it("deve converter ResultadoDTO para a entidade de domínio Resultado corretamente", () => {
    // Arrange
    const mockDTO: ResultadoDTO = {
      pautaId: "pauta-10",
      sessaoId: "sessao-20",
      votosSim: 15,
      votosNao: 3,
      resultado: "APROVADA",
    };

    // Act
    const result = ResultadoMapper.toDomain(mockDTO);

    // Assert
    expect(result).toBeInstanceOf(Resultado);
    expect(result.pautaId).toBe("pauta-10");
    expect(result.sessaoId).toBe("sessao-20");
    expect(result.votosSim).toBe(15);
    expect(result.votosNao).toBe(3);
    expect(result.resultado).toBe("APROVADA");
  });
});
