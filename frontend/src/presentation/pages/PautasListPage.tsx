import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { makeListarPautasUseCase } from "@/app/factories/PautaFactory";
import { PautaForm } from "@/presentation/components/organisms/PautaForm";

export function PautasListPage() {
  const listarPautasUseCase = makeListarPautasUseCase();
  const { data: pautas, isLoading } = useQuery({
    queryKey: ["pautas"],
    queryFn: () => listarPautasUseCase.execute(),
  });

  return (
    <div>
      <h2>Pautas Disponíveis</h2>
      <PautaForm />

      {isLoading ? (
        <p>Carregando...</p>
      ) : (
        <ul style={{ marginTop: "24px", listStyle: "none", padding: 0 }}>
          {pautas?.map((pauta) => (
            <li
              key={pauta.id}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                marginBottom: "8px",
              }}
            >
              <Link
                to={`/pautas/${pauta.id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "block",
                }}
              >
                <strong>{pauta.descricao}</strong>
                <br />
                <small>Criada em: {pauta.criadoEm.toLocaleDateString()}</small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
