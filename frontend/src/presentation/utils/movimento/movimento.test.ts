import { describe, expect, it } from "vitest";
import { entradaEscalonada, MOLA } from "./movimento";

describe("entradaEscalonada", () => {
  it("usa a mola padrão e atrasa cada item em relação ao anterior", () => {
    expect(entradaEscalonada(0).transition).toEqual({ ...MOLA, delay: 0 });
    expect(entradaEscalonada(2).transition.delay).toBeCloseTo(0.09);
  });

  it("limita o atraso em listas longas", () => {
    expect(entradaEscalonada(500).transition.delay).toBe(
      entradaEscalonada(8).transition.delay,
    );
  });
});
