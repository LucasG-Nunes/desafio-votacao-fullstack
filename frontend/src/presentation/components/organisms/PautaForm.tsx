import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCriarPauta } from "@/presentation/hooks/useCriarPauta";

const pautaSchema = z.object({
  descricao: z.string().min(3, "A descrição deve ter no mínimo 3 caracteres."),
});

type PautaFormData = z.infer<typeof pautaSchema>;

export function PautaForm() {
  const { mutate: criarPauta, isPending, error } = useCriarPauta();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PautaFormData>({
    resolver: zodResolver(pautaSchema),
  });

  const onSubmit = (data: PautaFormData) => {
    criarPauta(data.descricao, {
      onSuccess: () => reset(),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h3>Criar Nova Pauta</h3>
      <div>
        <input placeholder="Descrição da pauta" {...register("descricao")} />
        {errors.descricao && (
          <span style={{ color: "red" }}>{errors.descricao.message}</span>
        )}
      </div>
      {error && <div style={{ color: "red" }}>Erro ao criar a pauta.</div>}
      <button type="submit" disabled={isPending}>
        {isPending ? "Criando..." : "Criar Pauta"}
      </button>
    </form>
  );
}
