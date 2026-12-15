import { useVotar } from "@/presentation/hooks/useVotar";

interface VotoFormProps {
  sessaoId: string;
  associadoId: string;
}

export function VotoForm({ sessaoId, associadoId }: VotoFormProps) {
  const { mutate: votar, isPending, error } = useVotar();

  const handleVotar = (decisao: "SIM" | "NAO") => {
    console.log(sessaoId, associadoId, decisao);
    votar({ sessaoId, associadoId, decisao });
  };

  return (
    <div>
      <h2>Qual o seu voto?</h2>
      <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
        <button
          onClick={() => handleVotar("SIM")}
          disabled={isPending}
          style={{
            padding: "24px 48px",
            fontSize: "24px",
            background: "green",
            color: "white",
          }}
        >
          SIM
        </button>
        <button
          onClick={() => handleVotar("NAO")}
          disabled={isPending}
          style={{
            padding: "24px 48px",
            fontSize: "24px",
            background: "red",
            color: "white",
          }}
        >
          NÃO
        </button>
      </div>
      {error && (
        <div style={{ color: "red", marginTop: "16px" }}>
          Erro: {error.message}
        </div>
      )}
    </div>
  );
}
