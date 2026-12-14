import { useQuery } from "@tanstack/react-query";
import { makeObterResultadoUseCase } from "@/app/factories/ResultadoFactory";

export function useResultadoPauta(pautaId: string) {
  const obterResultadoUseCase = makeObterResultadoUseCase();

  return useQuery({
    queryKey: ["resultado", pautaId],
    queryFn: () => obterResultadoUseCase.execute(pautaId),
    retry: false, // Don't retry if the session is not closed yet (404/400)
  });
}
