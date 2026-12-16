import type { ReactNode } from "react";
import { Check, CircleAlert } from "lucide-react";
import { motion } from "motion/react";
import { MOLA } from "@/presentation/utils/movimento";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";

interface AlertaProps {
  tipo: "erro" | "sucesso" | "info";
  children: ReactNode;
}

export function Alerta({ tipo, children }: AlertaProps) {
  return (
    <motion.div
      role={tipo === "erro" ? "alert" : "status"}
      aria-live={tipo === "erro" ? "assertive" : "polite"}
      data-testid={`alerta-${tipo}`}
      className={`alerta alerta-${tipo}`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOLA}
    >
      {tipo === "sucesso" ? (
        <Check {...ICONE_DECORATIVO} />
      ) : (
        <CircleAlert {...ICONE_DECORATIVO} />
      )}
      <div>{children}</div>
    </motion.div>
  );
}
