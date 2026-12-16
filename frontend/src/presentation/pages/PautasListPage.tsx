import { useQuery } from "@tanstack/react-query";
import { makeListarPautasUseCase } from "@/app/factories/PautaFactory";
import { CabecalhoPagina } from "@/presentation/components/molecules/CabecalhoPagina";
import { ListaPautas } from "@/presentation/components/organisms/ListaPautas";
import { PautaForm } from "@/presentation/components/organisms/PautaForm";
import { useTituloDaPagina } from "@/presentation/hooks/useTituloDaPagina";

export function PautasListPage() {
  const listarPautasUseCase = makeListarPautasUseCase();
  const {
    data: pautas,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["pautas"],
    queryFn: () => listarPautasUseCase.execute(),
  });

  useTituloDaPagina("Pautas");

  return (
    <div data-testid="pagina-pautas">
      <CabecalhoPagina eyebrow="Ordem do dia" titulo="Pautas">
        Crie uma pauta ou abra uma existente para votar e ver o resultado.
      </CabecalhoPagina>

      <PautaForm />

      <h2 className="titulo-lista">Pautas disponíveis</h2>

      <ListaPautas
        pautas={pautas}
        carregando={isLoading}
        atualizando={isFetching}
        erro={error}
        onTentarDeNovo={() => void refetch()}
      />
    </div>
  );
}
