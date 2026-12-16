import type { ComponentProps, ReactNode } from "react";

interface CampoFormularioProps extends ComponentProps<"input"> {
  id: string;
  rotulo: string;
  invalido: boolean;
  children?: ReactNode;
}

export function CampoFormulario({
  id,
  rotulo,
  invalido,
  children,
  ...props
}: CampoFormularioProps) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} aria-invalid={invalido} {...props} />
      {children}
    </div>
  );
}
