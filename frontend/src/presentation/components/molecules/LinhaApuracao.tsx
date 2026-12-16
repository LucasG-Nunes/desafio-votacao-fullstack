import { motion } from "motion/react";

interface LinhaApuracaoProps {
  rotulo: string;
  votos: number;
  total: number;
  cor: "sim" | "nao";
}

export function LinhaApuracao({
  rotulo,
  votos,
  total,
  cor,
}: LinhaApuracaoProps) {
  const percentual = total > 0 ? (votos / total) * 100 : 0;
  const contagem = `${votos} ${votos === 1 ? "voto" : "votos"}`;

  return (
    <div className="apuracao-linha" data-testid={`apuracao-${cor}`}>
      <dt>{rotulo}</dt>
      <dd>
        {contagem}
        <span>{Math.round(percentual)}%</span>
      </dd>
      <dd className="apuracao-barra">
        <div
          className="barra"
          role="progressbar"
          aria-label={`Votos ${rotulo}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percentual)}
          aria-valuetext={`${contagem}, ${Math.round(percentual)}%`}
        >
          <motion.div
            className={`barra-valor barra-${cor}`}
            style={{ width: `${percentual}%` }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              type: "spring",
              stiffness: 90,
              damping: 20,
              delay: 0.15,
            }}
          />
        </div>
      </dd>
    </div>
  );
}
