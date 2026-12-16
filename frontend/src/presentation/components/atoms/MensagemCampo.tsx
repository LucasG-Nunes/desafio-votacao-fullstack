import type { ReactNode } from "react";

interface MensagemCampoProps {
  id: string;
  tipo: "erro" | "ajuda";
  children: ReactNode;
}

export function MensagemCampo({ id, tipo, children }: MensagemCampoProps) {
  return (
    <p
      id={id}
      className={`campo-${tipo}`}
      data-testid={id}
      role={tipo === "erro" ? "alert" : undefined}
    >
      {children}
    </p>
  );
}
