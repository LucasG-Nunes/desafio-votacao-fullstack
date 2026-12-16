import { describe, expect, it } from "vitest";
import {
  ajustarFechamento,
  formatarData,
  formatarDataHora,
  formatarRestante,
} from "./horarioDaSessao";

describe("ajustarFechamento", () => {
  const agora = Date.UTC(2026, 11, 15, 16, 0, 0);
  const lidaComoLocal = (hora: number, minuto: number) =>
    new Date(2026, 11, 15, hora, minuto, 0);

  it("lê como UTC o horário enviado sem fuso", () => {
    const fechamento = ajustarFechamento(lidaComoLocal(16, 1), true, agora);
    expect(fechamento.getTime() - agora).toBe(60_000);
  });

  it("tolera a sessão que acabou de zerar e ainda consta como aberta", () => {
    const fechamento = ajustarFechamento(lidaComoLocal(15, 59), true, agora);
    expect(fechamento.getTime() - agora).toBe(-60_000);
  });

  it("mantém a data original quando o UTC contradiz o servidor", () => {
    const original = lidaComoLocal(13, 1);
    expect(ajustarFechamento(original, true, agora)).toBe(original);
    const futura = lidaComoLocal(18, 0);
    expect(ajustarFechamento(futura, false, agora)).toBe(futura);
  });
});

describe("formatarRestante", () => {
  it.each([
    [-500, "00:00"],
    [65_000, "01:05"],
    [3_665_000, "1:01:05"],
  ])("formata %d ms como %s", (ms, texto) => {
    expect(formatarRestante(ms)).toBe(texto);
  });
});

describe("formatação de datas", () => {
  const data = new Date(2026, 11, 5, 9, 7);

  it("formata a data por extenso em português", () => {
    expect(formatarData(data)).toBe("5 de dezembro de 2026");
  });

  it("formata data e hora no padrão brasileiro", () => {
    expect(formatarDataHora(data)).toBe("05/12/2026, 09:07");
  });
});
