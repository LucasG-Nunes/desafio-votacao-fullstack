import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAVE_TOUR_VISTO, marcarTourVisto, tourJaVisto } from "./persistencia";

describe("persistência do tour", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("considera o tour não visto na primeira visita", () => {
    expect(tourJaVisto()).toBe(false);
  });

  it("lembra que o tour foi visto", () => {
    marcarTourVisto();
    expect(localStorage.getItem(CHAVE_TOUR_VISTO)).toBe("true");
    expect(tourJaVisto()).toBe(true);
  });

  it("não quebra nem reabre o tour quando o armazenamento está bloqueado", () => {
    const bloquear = () => {
      throw new DOMException("bloqueado", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(bloquear);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(bloquear);

    expect(marcarTourVisto).not.toThrow();
    expect(tourJaVisto()).toBe(true);
  });
});
