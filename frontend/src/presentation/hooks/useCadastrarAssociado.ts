import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeCadastrarAssociadoUseCase } from "@/app/factories/AssociadoFactory";

export function useCadastrarAssociado() {
  const queryClient = useQueryClient();
  const cadastrarAssociadoUseCase = makeCadastrarAssociadoUseCase();

  return useMutation({
    mutationFn: (cpf: string) => cadastrarAssociadoUseCase.execute(cpf),
    onSuccess: (data) => {
      queryClient.setQueryData(["associadoLogado"], data);
      localStorage.setItem("associadoId", data.id);
    },
  });
}
