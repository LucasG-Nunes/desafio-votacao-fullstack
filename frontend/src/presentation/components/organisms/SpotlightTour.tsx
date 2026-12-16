import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation } from "react-router-dom";
import { TourPopover } from "@/presentation/components/molecules/TourPopover";
import { TourSpotlight } from "@/presentation/components/molecules/TourSpotlight";
import type { Tour } from "@/presentation/contexts/TourContext";
import { useAlvo } from "@/presentation/hooks/useAlvo";
import { useTour } from "@/presentation/hooks/useTour";
import { MOLA } from "@/presentation/utils/movimento";
import { posicionarBalao, type Tamanho } from "@/utils/posicao";

const medirTela = (): Tamanho => ({
  largura: document.body.clientWidth,
  altura: window.innerHeight,
});

interface CamadaTourProps {
  tour: Tour;
  rotaAtual: string;
}

function CamadaTour({ tour, rotaAtual }: CamadaTourProps) {
  const { passo, indice, total, anterior, proximo, fechar } = tour;
  const reduzido = useReducedMotion() ?? false;
  const alvo = useAlvo(passo.alvo, rotaAtual, reduzido);
  const balaoRef = useRef<HTMLDivElement>(null);
  const [balao, setBalao] = useState<Tamanho>({ largura: 372, altura: 260 });
  const [tela, setTela] = useState(medirTela);

  useLayoutEffect(() => {
    const elemento = balaoRef.current!;
    const medir = () => {
      setBalao({
        largura: elemento.offsetWidth,
        altura: elemento.offsetHeight,
      });
      setTela(medirTela());
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    window.addEventListener("resize", medir);
    return () => {
      observador.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  useEffect(() => {
    balaoRef.current?.focus({ preventScroll: true });
  }, [indice]);

  const transicao = reduzido ? { duration: 0 } : MOLA;

  return (
    <motion.div
      className="tour"
      data-testid="tour-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduzido ? 0 : 0.2 }}
    >
      <TourSpotlight
        alvo={alvo}
        tela={tela}
        transicao={transicao}
        reduzido={reduzido}
      />
      <TourPopover
        ref={balaoRef}
        titulo={passo.titulo}
        texto={passo.texto}
        indice={indice}
        total={total}
        posicao={posicionarBalao(alvo, balao, tela)}
        transicao={transicao}
        reduzido={reduzido}
        onAnterior={anterior}
        onProximo={proximo}
        onPular={fechar}
      />
    </motion.div>
  );
}

export function SpotlightTour() {
  const tour = useTour();
  const { pathname } = useLocation();

  return createPortal(
    <AnimatePresence>
      {tour.aberto && <CamadaTour tour={tour} rotaAtual={pathname} />}
    </AnimatePresence>,
    document.body,
  );
}
