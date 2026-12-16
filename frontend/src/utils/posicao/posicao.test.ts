import { describe, expect, it } from "vitest";
import { posicionarBalao } from "./posicao";

const balao = { largura: 372, altura: 250 };
const desktop = { largura: 1280, altura: 800 };
const mobile = { largura: 390, altura: 844 };
const balaoMobile = { largura: 366, altura: 250 };

describe("posicionarBalao", () => {
  it("centraliza quando não há alvo", () => {
    expect(posicionarBalao(null, balao, desktop)).toEqual({ x: 454, y: 275 });
  });

  it("prefere o lado direito quando há espaço", () => {
    const alvo = { x: 112, y: 112, largura: 248, altura: 100 };
    expect(posicionarBalao(alvo, balao, desktop)).toEqual({ x: 380, y: 112 });
  });

  it("vai para baixo e, sem espaço, para cima do alvo", () => {
    const emCima = { x: 16, y: 140, largura: 358, altura: 200 };
    expect(posicionarBalao(emCima, balaoMobile, mobile).y).toBe(360);
    const embaixo = { x: 16, y: 600, largura: 358, altura: 200 };
    expect(posicionarBalao(embaixo, balaoMobile, mobile).y).toBe(330);
  });

  it("nunca sai da tela, mesmo com alvo maior que ela", () => {
    const enorme = { x: -50, y: -300, largura: 600, altura: 2000 };
    const { x, y } = posicionarBalao(enorme, balaoMobile, mobile);
    expect(x).toBeGreaterThanOrEqual(12);
    expect(y).toBeGreaterThanOrEqual(12);
    expect(y + balaoMobile.altura).toBeLessThanOrEqual(mobile.altura);
  });
});
