import { useQuery } from "@tanstack/react-query";
import { makeBuscarDetalhesPautaUseCase } from "@/app/factories/PautaFactory";

export function usePautaDetalhes(id: string) {
  const buscarDetalhesUseCase = makeBuscarDetalhesPautaUseCase();

  return useQuery({
    queryKey: ["pauta", id],
    queryFn: () => buscarDetalhesUseCase.execute(id),
    enabled: !!id,
  });
}
