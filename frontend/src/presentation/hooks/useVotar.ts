import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRegistrarVotoUseCase } from "@/app/factories/VotoFactory";

interface VotarParams {
  sessaoId: string;
  associadoId: string;
  decisao: "SIM" | "NAO";
}

export function useVotar() {
  const queryClient = useQueryClient();
  const registrarVotoUseCase = makeRegistrarVotoUseCase();

  return useMutation({
    mutationFn: ({ sessaoId, associadoId, decisao }: VotarParams) =>
      registrarVotoUseCase.execute(sessaoId, associadoId, decisao),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["resultado", variables.sessaoId],
      });
      queryClient.invalidateQueries({ queryKey: ["pautas"] });
    },
  });
}
