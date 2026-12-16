import { LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { MOLA } from "@/presentation/utils/movimento";

interface OpcaoVotoProps {
  decisao: "SIM" | "NAO";
  enviando: boolean;
  bloqueada: boolean;
  onClick: () => void;
}

export function OpcaoVoto({
  decisao,
  enviando,
  bloqueada,
  onClick,
}: OpcaoVotoProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      transition={MOLA}
      className={`opcao-voto opcao-${decisao.toLowerCase()}`}
      data-testid={`voto-${decisao.toLowerCase()}`}
      aria-pressed={enviando}
      aria-disabled={bloqueada}
      onClick={bloqueada ? undefined : onClick}
    >
      {enviando ? (
        <LoaderCircle {...ICONE_DECORATIVO} size={26} className="girando" />
      ) : (
        <span />
      )}
      {decisao === "SIM" ? "SIM" : "NÃO"}
    </motion.button>
  );
}
