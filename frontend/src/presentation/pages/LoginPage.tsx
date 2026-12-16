import { useNavigate } from "react-router-dom";
import { AssociadoForm } from "@/presentation/components/organisms/AssociadoForm";
import { BotaoLink } from "@/presentation/components/atoms/BotaoLink";
import { CabecalhoPagina } from "@/presentation/components/molecules/CabecalhoPagina";
import { useTituloDaPagina } from "@/presentation/hooks/useTituloDaPagina";

export function LoginPage() {
  const navigate = useNavigate();
  const identificado = !!localStorage.getItem("associadoId");

  useTituloDaPagina("Identificação");

  return (
    <div data-testid="pagina-login">
      <CabecalhoPagina
        eyebrow="Assembleia da cooperativa"
        titulo="Um associado, um voto."
      >
        Entre com seu CPF para participar das votações. Cada associado vota uma
        única vez em cada sessão.
      </CabecalhoPagina>
      <div className="pilha">
        {identificado && (
          <div className="painel painel-topo">
            <p>Você já se identificou neste navegador.</p>
            <BotaoLink to="/pautas" variante="secundario">
              Ver pautas
            </BotaoLink>
          </div>
        )}
        <AssociadoForm onSuccess={() => navigate("/pautas")} />
      </div>
    </div>
  );
}
