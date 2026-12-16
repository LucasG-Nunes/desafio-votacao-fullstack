export interface Retangulo {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

export interface Tamanho {
  largura: number;
  altura: number;
}

const MARGEM = 12;
const DISTANCIA = 20;

const limitar = (valor: number, minimo: number, maximo: number) =>
  Math.max(minimo, Math.min(valor, maximo));

export function posicionarBalao(
  alvo: Retangulo | null,
  balao: Tamanho,
  tela: Tamanho,
): { x: number; y: number } {
  const maxX = Math.max(MARGEM, tela.largura - balao.largura - MARGEM);
  const maxY = Math.max(MARGEM, tela.altura - balao.altura - MARGEM);

  if (!alvo) {
    return {
      x: limitar((tela.largura - balao.largura) / 2, MARGEM, maxX),
      y: limitar((tela.altura - balao.altura) / 2, MARGEM, maxY),
    };
  }

  const direita = alvo.x + alvo.largura + DISTANCIA;
  const esquerda = alvo.x - DISTANCIA - balao.largura;
  const abaixo = alvo.y + alvo.altura + DISTANCIA;
  const acima = alvo.y - DISTANCIA - balao.altura;
  const alinhadoX = limitar(alvo.x, MARGEM, maxX);
  const alinhadoY = limitar(alvo.y, MARGEM, maxY);

  if (direita <= maxX) return { x: direita, y: alinhadoY };
  if (abaixo <= maxY) return { x: alinhadoX, y: Math.max(MARGEM, abaixo) };
  if (acima >= MARGEM) return { x: alinhadoX, y: Math.min(acima, maxY) };
  if (esquerda >= MARGEM) return { x: esquerda, y: alinhadoY };

  const alvoNaMetadeDeCima = alvo.y + alvo.altura / 2 < tela.altura / 2;
  return { x: alinhadoX, y: alvoNaMetadeDeCima ? maxY : MARGEM };
}
