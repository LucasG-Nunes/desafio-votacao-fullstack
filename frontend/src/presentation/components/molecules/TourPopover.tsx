import type { KeyboardEvent, Ref } from "react";
import { motion, type Transition } from "motion/react";
import { Botao } from "@/presentation/components/atoms/Botao";
import { IndicadorPassos } from "@/presentation/components/atoms/IndicadorPassos";

interface TourPopoverProps {
  ref: Ref<HTMLDivElement>;
  titulo: string;
  texto: string;
  indice: number;
  total: number;
  posicao: { x: number; y: number };
  transicao: Transition;
  reduzido: boolean;
  onAnterior: () => void;
  onProximo: () => void;
  onPular: () => void;
}

function manterFocoNoBalao(evento: KeyboardEvent<HTMLDivElement>) {
  if (evento.key !== "Tab") return;
  const balao = evento.currentTarget;
  const botoes = balao.querySelectorAll("button");
  const primeiro = botoes[0];
  const ultimo = botoes[botoes.length - 1];
  const ativo = document.activeElement;
  if (evento.shiftKey && (ativo === primeiro || ativo === balao)) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && ativo === ultimo) {
    evento.preventDefault();
    primeiro.focus();
  }
}

export function TourPopover({
  ref,
  titulo,
  texto,
  indice,
  total,
  posicao,
  transicao,
  reduzido,
  onAnterior,
  onProximo,
  onPular,
}: TourPopoverProps) {
  const ultimoPasso = indice === total - 1;

  return (
    <motion.div
      ref={ref}
      className="tour-balao"
      data-testid="tour-popover"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-titulo"
      aria-describedby="tour-texto"
      tabIndex={-1}
      onKeyDown={manterFocoNoBalao}
      initial={false}
      animate={posicao}
      transition={transicao}
    >
      <div aria-live="polite" aria-atomic="true">
        <motion.div
          key={indice}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduzido ? 0 : 0.25 }}
        >
          <p className="eyebrow numerico">
            {indice + 1} de {total}
          </p>
          <h2 id="tour-titulo">{titulo}</h2>
          <p id="tour-texto">{texto}</p>
        </motion.div>
      </div>

      <IndicadorPassos indice={indice} total={total} />

      <div className="tour-acoes">
        {!ultimoPasso && (
          <Botao data-testid="tour-pular" variante="discreto" onClick={onPular}>
            Pular tour
          </Botao>
        )}
        {indice > 0 && (
          <Botao
            data-testid="tour-anterior"
            variante="secundario"
            onClick={onAnterior}
          >
            Anterior
          </Botao>
        )}
        <Botao data-testid="tour-proximo" onClick={onProximo}>
          {ultimoPasso ? "Concluir" : "Próximo"}
        </Botao>
      </div>
    </motion.div>
  );
}
