import { useNavigate } from "react-router-dom";
import { AssociadoForm } from "@/presentation/components/organisms/AssociadoForm";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <div>
      <AssociadoForm onSuccess={() => navigate("/pautas")} />
    </div>
  );
}
