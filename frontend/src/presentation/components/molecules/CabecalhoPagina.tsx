import type { ReactNode } from "react";

interface CabecalhoPaginaProps {
  titulo: string;
  eyebrow?: string;
  tamanho?: "padrao" | "pauta";
  children: ReactNode;
}

export function CabecalhoPagina({
  titulo,
  eyebrow,
  tamanho = "padrao",
  children,
}: CabecalhoPaginaProps) {
  return (
    <header className="cabecalho">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className={tamanho === "pauta" ? "pauta-titulo" : undefined}>
        {titulo}
      </h1>
      <p>{children}</p>
    </header>
  );
}
