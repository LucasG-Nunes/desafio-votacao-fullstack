import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeAbrirSessaoUseCase } from "@/app/factories/SessaoFactory";

interface AbrirSessaoParams {
  pautaId: string;
  duracaoMinutos?: number;
}

export function useAbrirSessao() {
  const queryClient = useQueryClient();
  const abrirSessaoUseCase = makeAbrirSessaoUseCase();

  return useMutation({
    mutationFn: ({ pautaId, duracaoMinutos }: AbrirSessaoParams) =>
      abrirSessaoUseCase.execute(pautaId, duracaoMinutos),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pauta", variables.pautaId] });
      queryClient.invalidateQueries({ queryKey: ["pautas"] });
    },
  });
}
