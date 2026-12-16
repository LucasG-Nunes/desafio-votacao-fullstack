import { useRef, type MouseEvent } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import { MenuPrincipal } from "@/presentation/components/organisms/MenuPrincipal";
import { SpotlightTour } from "@/presentation/components/organisms/SpotlightTour";
import { TourProvider } from "@/presentation/contexts/TourProvider";
import { useFocoNaTrocaDeRota } from "@/presentation/hooks/useFocoNaTrocaDeRota";
import { useTour } from "@/presentation/hooks/useTour";
import { MOLA } from "@/presentation/utils/movimento";

function Aplicacao() {
  const { pathname } = useLocation();
  const { aberto } = useTour();
  const conteudoRef = useRef<HTMLElement>(null);
  useFocoNaTrocaDeRota(conteudoRef);

  const pularParaConteudo = (evento: MouseEvent) => {
    evento.preventDefault();
    conteudoRef.current?.focus();
  };

  return (
    <div className="aplicacao" inert={aberto}>
      <a
        href="#conteudo"
        className="pular-conteudo"
        data-testid="pular-para-conteudo"
        onClick={pularParaConteudo}
      >
        Pular para o conteúdo
      </a>
      <MenuPrincipal />
      <motion.main
        key={pathname}
        ref={conteudoRef}
        id="conteudo"
        className="conteudo"
        aria-label="Conteúdo principal"
        tabIndex={-1}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={MOLA}
      >
        <Outlet />
      </motion.main>
    </div>
  );
}

export function MainLayoutTemplate() {
  return (
    <MotionConfig reducedMotion="user">
      <TourProvider>
        <Aplicacao />
        <SpotlightTour />
      </TourProvider>
    </MotionConfig>
  );
}
