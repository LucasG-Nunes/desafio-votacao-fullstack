import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePautasEmCache } from "@/presentation/hooks/usePautasEmCache";
import { montarPassos } from "@/presentation/constants/passosDoTour";
import {
  marcarTourVisto,
  tourJaVisto,
} from "@/presentation/utils/persistencia";
import { TourContext, type Tour } from "./TourContext";

export function TourProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const localizacao = useLocation();
  const [aberto, setAberto] = useState(() => !tourJaVisto());
  const [indice, setIndice] = useState(0);

  const origem = useRef(localizacao);
  const estavaAberto = useRef(false);
  const focoAnterior = useRef<Element | null>(null);

  const primeiraPautaId = usePautasEmCache()?.[0]?.id;
  const passos = useMemo(
    () => montarPassos(primeiraPautaId),
    [primeiraPautaId],
  );
  const passo = passos[indice];

  const abrir = useCallback(() => {
    origem.current = localizacao;
    focoAnterior.current = document.activeElement;
    setIndice(0);
    setAberto(true);
  }, [localizacao]);

  const fechar = useCallback(() => {
    marcarTourVisto();
    setAberto(false);
    const { pathname, search, hash, state } = origem.current;
    if (pathname !== window.location.pathname) {
      navigate({ pathname, search, hash }, { replace: true, state });
    }
  }, [navigate]);

  const irPara = useCallback(
    (novo: number) => {
      if (novo >= passos.length) fechar();
      else setIndice(Math.max(0, novo));
    },
    [fechar, passos.length],
  );

  const anterior = useCallback(() => irPara(indice - 1), [indice, irPara]);
  const proximo = useCallback(() => irPara(indice + 1), [indice, irPara]);

  const rota = aberto ? passo.rota : undefined;
  useEffect(() => {
    if (rota && rota !== window.location.pathname) {
      navigate(rota, { replace: true });
    }
  }, [rota, navigate]);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
      const acao = {
        Escape: fechar,
        ArrowRight: proximo,
        ArrowLeft: anterior,
      }[evento.key];
      if (!acao) return;
      evento.preventDefault();
      acao();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, anterior, fechar, proximo]);

  useEffect(() => {
    if (aberto) {
      estavaAberto.current = true;
      return;
    }
    if (!estavaAberto.current) return;
    estavaAberto.current = false;
    const origemDoFoco =
      focoAnterior.current?.isConnected &&
      focoAnterior.current !== document.body
        ? focoAnterior.current
        : document.querySelector('[data-tour="tour"]');
    (origemDoFoco as HTMLElement | null)?.focus({ preventScroll: true });
    focoAnterior.current = null;
  }, [aberto]);

  const tour = useMemo<Tour>(
    () => ({
      aberto,
      passo,
      indice,
      total: passos.length,
      abrir,
      fechar,
      anterior,
      proximo,
    }),
    [aberto, passo, indice, passos.length, abrir, fechar, anterior, proximo],
  );

  return <TourContext.Provider value={tour}>{children}</TourContext.Provider>;
}
