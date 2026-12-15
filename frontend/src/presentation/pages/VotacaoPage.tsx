import { useParams, useNavigate } from "react-router-dom";
import { VotoForm } from "@/presentation/components/organisms/VotoForm";

export function VotacaoPage() {
  const { sessaoId } = useParams<{ sessaoId: string }>();
  const navigate = useNavigate();
  const associadoId = localStorage.getItem("associadoId");

  if (!associadoId) {
    return (
      <div>
        <p>Você precisa estar identificado para votar.</p>
        <button onClick={() => navigate("/")}>Ir para Login</button>
      </div>
    );
  }

  return (
    <div>
      <VotoForm sessaoId={sessaoId!} associadoId={associadoId} />
      <button style={{ marginTop: "24px" }} onClick={() => navigate(-1)}>
        Voltar
      </button>
    </div>
  );
}
