import { useEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export function useFocoNaTrocaDeRota(conteudo: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const tipo = useNavigationType();
  const rotaAnterior = useRef(pathname);

  useEffect(() => {
    if (rotaAnterior.current === pathname) return;
    rotaAnterior.current = pathname;
    if (tipo !== "REPLACE") conteudo.current?.focus({ preventScroll: true });
  }, [pathname, tipo, conteudo]);
}
