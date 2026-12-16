interface EsqueletoProps {
  altura: number;
  largura?: string;
}

export function Esqueleto({ altura, largura = "100%" }: EsqueletoProps) {
  return (
    <span
      className="esqueleto"
      style={{ height: altura, width: largura }}
      aria-hidden="true"
    />
  );
}
