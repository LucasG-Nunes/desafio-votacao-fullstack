import { describe, expect, it } from "vitest";
import { formatarCpf, somenteDigitos } from "./cpf";

describe("cpf", () => {
  it.each([
    ["", ""],
    ["123", "123"],
    ["1234", "123.4"],
    ["1234567", "123.456.7"],
    ["12345678901", "123.456.789-01"],
    ["123.456.789-0199", "123.456.789-01"],
  ])("formata %s como %s", (entrada, saida) => {
    expect(formatarCpf(entrada)).toBe(saida);
  });

  it("remove a máscara", () => {
    expect(somenteDigitos("123.456.789-01")).toBe("12345678901");
  });
});
