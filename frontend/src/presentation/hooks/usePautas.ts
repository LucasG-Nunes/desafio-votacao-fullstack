import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PautaService } from "@/infrastructure/services/PautaService";
import { ListarPautasUseCase } from "@/core/useCases/pauta/ListarPautasUseCase";
import { CriarPautaUseCase } from "@/core/useCases/pauta/CriarPautaUseCase";

const pautaService = new PautaService();
const listarPautasUseCase = new ListarPautasUseCase(pautaService);
const criarPautaUseCase = new CriarPautaUseCase(pautaService);

export const usePautas = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["pautas"],
    queryFn: () => listarPautasUseCase.execute(),
  });

  const mutation = useMutation({
    mutationFn: (data: { titulo: string; descricao: string }) =>
      criarPautaUseCase.execute(data.titulo, data.descricao),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pautas"] });
    },
  });

  return {
    pautas: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    criarPauta: mutation.mutateAsync,
    isCreating: mutation.isPending,
  };
};
