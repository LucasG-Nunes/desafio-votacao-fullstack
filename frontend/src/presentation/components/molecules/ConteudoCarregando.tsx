import { Esqueleto } from "@/presentation/components/atoms/Esqueleto";

interface ConteudoCarregandoProps {
  rotulo: string;
  className: string;
  esqueletos: { altura: number; largura?: string }[];
}

export function ConteudoCarregando({
  rotulo,
  className,
  esqueletos,
}: ConteudoCarregandoProps) {
  return (
    <>
      <span className="so-leitor" role="status" data-testid="carregando">
        {rotulo}
      </span>
      <div className={className} aria-busy="true">
        {esqueletos.map((esqueleto, indice) => (
          <Esqueleto key={indice} {...esqueleto} />
        ))}
      </div>
    </>
  );
}
