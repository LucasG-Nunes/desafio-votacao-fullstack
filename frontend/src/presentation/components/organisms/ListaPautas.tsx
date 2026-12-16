import { motion } from "motion/react";
import type { Pauta } from "@/core/entities/Pauta";
import { Botao } from "@/presentation/components/atoms/Botao";
import { ConteudoCarregando } from "@/presentation/components/molecules/ConteudoCarregando";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { CartaoPauta } from "@/presentation/components/molecules/CartaoPauta";
import { entradaEscalonada } from "@/presentation/utils/movimento";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

interface ListaPautasProps {
  pautas?: Pauta[];
  carregando: boolean;
  atualizando: boolean;
  erro: unknown;
  onTentarDeNovo: () => void;
}

export function ListaPautas({
  pautas,
  carregando,
  atualizando,
  erro,
  onTentarDeNovo,
}: ListaPautasProps) {
  if (carregando)
    return (
      <ConteudoCarregando
        rotulo="Carregando pautas..."
        className="lista"
        esqueletos={[{ altura: 80 }, { altura: 80 }, { altura: 80 }]}
      />
    );

  if (pautas?.length)
    return (
      <ul className="lista" role="list" data-testid="lista-pautas">
        {pautas.map((pauta, indice) => (
          <motion.li key={pauta.id} {...entradaEscalonada(indice)}>
            <CartaoPauta
              pauta={pauta}
              data-tour={indice === 0 ? "lista-pautas" : undefined}
            />
          </motion.li>
        ))}
      </ul>
    );

  if (erro)
    return (
      <div className="pilha" data-tour="lista-pautas">
        <Alerta tipo="erro">
          {mensagemDeErro(erro, "Não foi possível carregar as pautas.")}
        </Alerta>
        <Botao
          data-testid="botao-tentar-de-novo"
          variante="secundario"
          onClick={onTentarDeNovo}
          carregando={atualizando}
        >
          Tentar de novo
        </Botao>
      </div>
    );

  return (
    <div className="vazio" data-testid="lista-vazia" data-tour="lista-pautas">
      <p>Nenhuma pauta ainda.</p>
      <p className="suave">Crie a primeira no formulário acima para começar.</p>
    </div>
  );
}
