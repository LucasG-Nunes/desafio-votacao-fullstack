import { describe, it, expect } from "vitest";
import {
  AssociadoMapper,
  type AssociadoDTO,
} from "@/infrastructure/mappers/AssociadoMapper";
import { Associado } from "@/core/entities/Associado";

describe("AssociadoMapper", () => {
  it("deve converter AssociadoDTO para a entidade de domínio Associado corretamente", () => {
    // Arrange
    const mockDTO: AssociadoDTO = {
      id: "assoc-123",
      cpf: "12345678901",
    };

    // Act
    const result = AssociadoMapper.toDomain(mockDTO);

    // Assert
    expect(result).toBeInstanceOf(Associado);
    expect(result.id).toBe("assoc-123");
    expect(result.cpf).toBe("12345678901");
  });
});
