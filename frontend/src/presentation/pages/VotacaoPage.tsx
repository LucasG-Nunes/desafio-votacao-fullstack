import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { VotoForm } from "@/presentation/components/organisms/VotoForm";
import { Botao } from "@/presentation/components/atoms/Botao";
import { CabecalhoPagina } from "@/presentation/components/molecules/CabecalhoPagina";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { useTituloDaPagina } from "@/presentation/hooks/useTituloDaPagina";

export function VotacaoPage() {
  const { sessaoId } = useParams<{ sessaoId: string }>();
  const navigate = useNavigate();
  const { state } = useLocation();
  const associadoId = localStorage.getItem("associadoId");
  const descricao = (state as { descricao?: string } | null)?.descricao;

  useTituloDaPagina("Votação");

  if (!associadoId) {
    return (
      <div data-testid="pagina-votacao">
        <CabecalhoPagina
          eyebrow="Falta um passo"
          titulo="Identifique-se antes de votar"
        >
          Você precisa estar identificado para votar. Basta informar o CPF.
        </CabecalhoPagina>
        <Botao data-testid="botao-informar-cpf" onClick={() => navigate("/")}>
          Informar CPF
        </Botao>
      </div>
    );
  }

  return (
    <div data-testid="pagina-votacao">
      <Botao
        variante="discreto"
        data-testid="botao-voltar"
        className="voltar"
        onClick={() => navigate(-1)}
      >
        <ChevronLeft {...ICONE_DECORATIVO} />
        Voltar
      </Botao>
      <CabecalhoPagina
        eyebrow="Qual o seu voto?"
        titulo={descricao ?? "Registre seu voto"}
        tamanho="pauta"
      >
        O voto é enviado assim que você escolhe e não pode ser alterado.
      </CabecalhoPagina>
      <VotoForm sessaoId={sessaoId!} associadoId={associadoId} />
    </div>
  );
}
