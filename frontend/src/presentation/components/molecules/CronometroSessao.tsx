import { useEffect, useRef, useState } from "react";
import { formatarRestante } from "@/utils/horarioDaSessao";

interface CronometroSessaoProps {
  fechamento: Date;
  onEncerrar: () => void;
}

const INTERVALO_CONFIRMACAO_MS = 3000;

export function CronometroSessao({
  fechamento,
  onEncerrar,
}: CronometroSessaoProps) {
  const [agora, setAgora] = useState(() => Date.now());
  const encerrarRef = useRef(onEncerrar);
  const restante = fechamento.getTime() - agora;
  const encerrou = restante <= 0;

  useEffect(() => {
    encerrarRef.current = onEncerrar;
  });

  useEffect(() => {
    if (encerrou) {
      encerrarRef.current();
      const id = setInterval(
        () => encerrarRef.current(),
        INTERVALO_CONFIRMACAO_MS,
      );
      return () => clearInterval(id);
    }
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [encerrou]);

  return (
    <p
      className="cronometro"
      role="timer"
      aria-live="off"
      aria-label="Tempo restante"
      data-testid="cronometro-sessao"
    >
      {formatarRestante(restante)}
    </p>
  );
}
