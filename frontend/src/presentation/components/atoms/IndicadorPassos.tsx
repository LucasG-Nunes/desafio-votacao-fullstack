interface IndicadorPassosProps {
  indice: number;
  total: number;
}

export function IndicadorPassos({ indice, total }: IndicadorPassosProps) {
  return (
    <div className="tour-passos" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} data-feito={i <= indice} />
      ))}
    </div>
  );
}
