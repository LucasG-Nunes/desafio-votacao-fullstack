import { Link, useLocation } from "react-router-dom";
import { Check, CircleHelp, FileText, IdCard } from "lucide-react";
import { motion } from "motion/react";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { Logo } from "@/presentation/components/atoms/Logo";
import { ItemMenu } from "@/presentation/components/molecules/ItemMenu";
import { usePautasEmCache } from "@/presentation/hooks/usePautasEmCache";
import { useTour } from "@/presentation/hooks/useTour";
import { MOLA } from "@/presentation/utils/movimento";

export function MenuPrincipal() {
  const { pathname } = useLocation();
  const { abrir } = useTour();
  const pautas = usePautasEmCache();
  const identificado = !!localStorage.getItem("associadoId");

  return (
    <header className="lateral">
      <Link to="/" className="marca">
        <Logo />
        Votação Cooperativa
      </Link>

      <nav
        className="menu"
        aria-label="Principal"
        data-tour="navegacao"
        data-testid="menu-principal"
      >
        <ul>
          <li>
            <ItemMenu
              to="/"
              rotulo="Identificação"
              data-testid="menu-identificacao"
              Icone={IdCard}
              ativo={pathname === "/"}
              dica={
                identificado && (
                  <span className="menu-dica">
                    <Check {...ICONE_DECORATIVO} size={16} />
                    <span className="so-leitor">concluída</span>
                  </span>
                )
              }
            />
          </li>
          <li>
            <ItemMenu
              to="/pautas"
              rotulo="Pautas"
              data-testid="menu-pautas"
              Icone={FileText}
              ativo={pathname !== "/"}
              dica={
                !!pautas?.length && (
                  <span className="contagem numerico">
                    {pautas.length}
                    <span className="so-leitor">
                      {pautas.length === 1 ? " cadastrada" : " cadastradas"}
                    </span>
                  </span>
                )
              }
            />
          </li>
        </ul>
      </nav>

      <motion.button
        type="button"
        className="menu-item menu-tour"
        data-tour="tour"
        data-testid="tour-reabrir"
        aria-haspopup="dialog"
        onClick={abrir}
        whileTap={{ scale: 0.98 }}
        transition={MOLA}
      >
        <CircleHelp {...ICONE_DECORATIVO} />
        Tour guiado
      </motion.button>
    </header>
  );
}
