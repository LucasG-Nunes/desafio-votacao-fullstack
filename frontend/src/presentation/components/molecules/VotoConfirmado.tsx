import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { MOLA, trocaDeEstado } from "@/presentation/utils/movimento";

export function VotoConfirmado({ decisao }: { decisao: "SIM" | "NAO" }) {
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.div
      {...trocaDeEstado}
      className="painel voto-confirmado"
      data-testid="voto-confirmado"
    >
      <motion.span
        className="voto-selo"
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ ...MOLA, delay: 0.08 }}
      >
        <Check {...ICONE_DECORATIVO} size={26} />
      </motion.span>
      <h2 ref={tituloRef} tabIndex={-1}>
        Voto registrado
      </h2>
      <p className="suave">
        Você votou {decisao === "SIM" ? "SIM" : "NÃO"}. O resultado aparece na
        página da pauta quando a sessão encerrar.
      </p>
    </motion.div>
  );
}
