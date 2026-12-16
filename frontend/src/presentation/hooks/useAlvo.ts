import { useEffect, useState } from "react";
import type { Retangulo } from "@/utils/posicao";

const ESPERA_MAXIMA_MS = 3000;
const ACOMPANHAR_ENTRADA_MS = 900;

const iguais = (a: Retangulo | null, b: Retangulo) =>
  !!a &&
  a.x === b.x &&
  a.y === b.y &&
  a.largura === b.largura &&
  a.altura === b.altura;

export function useAlvo(
  alvo: string | undefined,
  rota: string,
  movimentoReduzido: boolean,
): Retangulo | null {
  const [retangulo, setRetangulo] = useState<Retangulo | null>(null);

  useEffect(() => {
    if (!alvo) return;

    let elemento: Element | null = null;
    let quadro = 0;

    const medir = () => {
      if (!elemento) return;
      const { x, y, width, height } = elemento.getBoundingClientRect();
      const novo = { x, y, largura: width, altura: height };
      setRetangulo((atual) => (iguais(atual, novo) ? atual : novo));
    };

    const acompanharEntrada = (fim: number) => {
      medir();
      if (performance.now() < fim) {
        quadro = requestAnimationFrame(() => acompanharEntrada(fim));
      }
    };

    const observadorTamanho = new ResizeObserver(medir);

    const localizar = () => {
      if (elemento?.isConnected) return;
      elemento = document.querySelector(`[data-tour="${alvo}"]`);
      if (!elemento) return;
      clearTimeout(limite);
      observadorTamanho.disconnect();
      observadorTamanho.observe(elemento);
      observadorTamanho.observe(document.body);
      elemento.scrollIntoView({
        behavior: movimentoReduzido ? "instant" : "smooth",
        block: window.innerWidth <= 820 ? "start" : "center",
      });
      cancelAnimationFrame(quadro);
      acompanharEntrada(performance.now() + ACOMPANHAR_ENTRADA_MS);
    };

    const limite = setTimeout(() => setRetangulo(null), ESPERA_MAXIMA_MS);
    const observadorDom = new MutationObserver(localizar);
    observadorDom.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", medir, { capture: true, passive: true });
    window.addEventListener("resize", medir);
    localizar();

    return () => {
      clearTimeout(limite);
      cancelAnimationFrame(quadro);
      observadorDom.disconnect();
      observadorTamanho.disconnect();
      window.removeEventListener("scroll", medir, { capture: true });
      window.removeEventListener("resize", medir);
    };
  }, [alvo, rota, movimentoReduzido]);

  return alvo ? retangulo : null;
}
