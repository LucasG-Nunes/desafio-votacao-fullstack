import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeCriarPautaUseCase } from "@/app/factories/PautaFactory";

export function useCriarPauta() {
  const queryClient = useQueryClient();
  const criarPautaUseCase = makeCriarPautaUseCase();

  return useMutation({
    mutationFn: (descricao: string) => criarPautaUseCase.execute(descricao),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pautas"] });
    },
  });
}
