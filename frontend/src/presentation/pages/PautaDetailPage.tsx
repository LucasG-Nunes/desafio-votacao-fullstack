import { useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { BotaoLink } from "@/presentation/components/atoms/BotaoLink";
import { ConteudoCarregando } from "@/presentation/components/molecules/ConteudoCarregando";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { CabecalhoPagina } from "@/presentation/components/molecules/CabecalhoPagina";
import { PainelSessao } from "@/presentation/components/organisms/PainelSessao";
import { useTituloDaPagina } from "@/presentation/hooks/useTituloDaPagina";
import { usePautaDetalhes } from "@/presentation/hooks/usePautaDetalhes";
import { formatarData } from "@/utils/horarioDaSessao";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

const PAUTA_AUSENTE = "Pauta não encontrada.";

function VoltarParaPautas() {
  return (
    <BotaoLink
      data-testid="botao-voltar"
      to="/pautas"
      variante="discreto"
      className="voltar"
    >
      <ChevronLeft {...ICONE_DECORATIVO} />
      Pautas
    </BotaoLink>
  );
}

export function PautaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: pauta, isLoading, error, refetch } = usePautaDetalhes(id!);

  useTituloDaPagina(pauta?.descricao ?? "Pauta");

  if (isLoading)
    return (
      <div data-testid="pagina-pauta">
        <VoltarParaPautas />
        <ConteudoCarregando
          rotulo="Carregando pauta..."
          className="pilha"
          esqueletos={[
            { altura: 44, largura: "80%" },
            { altura: 20, largura: "35%" },
            { altura: 220 },
          ]}
        />
      </div>
    );
  if (!pauta)
    return (
      <div data-testid="pagina-pauta">
        <VoltarParaPautas />
        <Alerta tipo="erro">
          {error ? mensagemDeErro(error, PAUTA_AUSENTE) : PAUTA_AUSENTE}
        </Alerta>
      </div>
    );

  return (
    <div data-testid="pagina-pauta">
      <VoltarParaPautas />
      <CabecalhoPagina titulo={pauta.descricao} tamanho="pauta">
        Criada em {formatarData(pauta.criadoEm)}
      </CabecalhoPagina>
      <PainelSessao pauta={pauta} onEncerrar={() => void refetch()} />
    </div>
  );
}
