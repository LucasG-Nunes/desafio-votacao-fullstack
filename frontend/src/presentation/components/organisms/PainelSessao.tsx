import { AnimatePresence, motion } from "motion/react";
import type { PautaDetalhe } from "@/core/entities/PautaDetalhe";
import { BotaoLink } from "@/presentation/components/atoms/BotaoLink";
import {
  ROTULOS_SESSAO,
  type SituacaoSessao,
} from "@/presentation/constants/situacaoDaSessao";
import { CronometroSessao } from "@/presentation/components/molecules/CronometroSessao";
import { ResumoSessao } from "@/presentation/components/molecules/ResumoSessao";
import { trocaDeEstado } from "@/presentation/utils/movimento";
import { ajustarFechamento } from "@/utils/horarioDaSessao";
import { AbrirSessaoForm } from "./AbrirSessaoForm";
import { ResultadoPanel } from "./ResultadoPanel";

interface PainelSessaoProps {
  pauta: PautaDetalhe;
  onEncerrar: () => void;
}

export function PainelSessao({ pauta, onEncerrar }: PainelSessaoProps) {
  const { sessao } = pauta;
  const situacao: SituacaoSessao = !sessao
    ? "sem-sessao"
    : sessao.aberta
      ? "aberta"
      : "encerrada";
  const fechamento =
    sessao && ajustarFechamento(sessao.dataFechamento, sessao.aberta);

  return (
    <section
      className="painel"
      data-tour="sessao"
      data-testid="painel-sessao"
      aria-label="Sessão"
    >
      <p className="so-leitor" role="status">
        {ROTULOS_SESSAO[situacao]}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={situacao} className="pilha" {...trocaDeEstado}>
          <ResumoSessao situacao={situacao} fechamento={fechamento} />

          {!sessao || !fechamento ? (
            <>
              <h2>Abrir sessão de votação</h2>
              <AbrirSessaoForm pautaId={pauta.id} />
            </>
          ) : sessao.aberta ? (
            <>
              <CronometroSessao
                fechamento={fechamento}
                onEncerrar={onEncerrar}
              />
              <BotaoLink
                data-testid="botao-ir-votacao"
                to={`/votar/${sessao.id}`}
                state={{ descricao: pauta.descricao }}
              >
                Ir para votação
              </BotaoLink>
            </>
          ) : (
            <ResultadoPanel pautaId={pauta.id} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
