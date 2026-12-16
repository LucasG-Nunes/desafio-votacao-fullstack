import { describe, it, expect } from "vitest";
import {
  SessaoMapper,
  type SessaoDTO,
} from "@/infrastructure/mappers/SessaoMapper";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";
import { ajustarFechamento, formatarRestante } from "@/utils/horarioDaSessao";

describe("SessaoMapper", () => {
  // Corpo real de POST /pautas/{pautaId}/sessoes: sem fuso, com frações de
  // segundo além dos milissegundos e sem o ID da pauta.
  const respostaDaApi: SessaoDTO = {
    id: "1b9e35be-178a-450e-ae22-a31a08064f02",
    dataAbertura: "2026-12-16T16:34:07.503512",
    dataFechamento: "2026-12-16T16:39:07.501027894",
  };

  it("deve converter a resposta da API para SessaoVotacao com datas válidas", () => {
    // Act
    const result = SessaoMapper.toDomain(respostaDaApi, "pauta-100");

    // Assert
    expect(result).toBeInstanceOf(SessaoVotacao);
    expect(result.id).toBe("1b9e35be-178a-450e-ae22-a31a08064f02");
    expect(result.pautaId).toBe("pauta-100");
    expect(result.dataAbertura).toEqual(new Date(2026, 11, 16, 16, 34, 7, 503));
    expect(result.dataFechamento).toEqual(
      new Date(2026, 11, 16, 16, 39, 7, 501),
    );
  });

  it("deve gerar um fechamento que alimenta o cronômetro", () => {
    // Arrange
    const agora = Date.UTC(2026, 11, 16, 16, 34, 7);

    // Act
    const { dataFechamento } = SessaoMapper.toDomain(
      respostaDaApi,
      "pauta-100",
    );
    const fechamento = ajustarFechamento(dataFechamento, true, agora);

    // Assert
    expect(formatarRestante(fechamento.getTime() - agora)).toBe("05:00");
  });
});
