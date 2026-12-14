import { describe, it, expect } from "vitest";
import { VotoMapper, type VotoDTO } from "@/infrastructure/mappers/VotoMapper";
import { Voto } from "@/core/entities/Voto";

describe("VotoMapper", () => {
  it("deve converter VotoDTO para a entidade Voto com registradoEm como instância de Date", () => {
    // Arrange
    const mockDTO: VotoDTO = {
      id: "voto-777",
      registradoEm: "2026-08-10T11:45:00.000Z",
    };

    // Act
    const result = VotoMapper.toDomain(mockDTO);

    // Assert
    expect(result).toBeInstanceOf(Voto);
    expect(result.id).toBe("voto-777");
    expect(result.registradoEm).toBeInstanceOf(Date);
    expect(result.registradoEm.toISOString()).toBe("2026-08-10T11:45:00.000Z");
  });
});

