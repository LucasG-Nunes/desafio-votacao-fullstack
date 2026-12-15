import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCadastrarAssociado } from "@/presentation/hooks/useCadastrarAssociado";

const associadoSchema = z.object({
  cpf: z.string().length(11, "O CPF deve ter exatamente 11 caracteres."),
});

type AssociadoFormData = z.infer<typeof associadoSchema>;

interface AssociadoFormProps {
  onSuccess?: () => void;
}

export function AssociadoForm({ onSuccess }: AssociadoFormProps) {
  const { mutate: cadastrar, isPending, error } = useCadastrarAssociado();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssociadoFormData>({
    resolver: zodResolver(associadoSchema),
  });

  const onSubmit = ({ cpf }: AssociadoFormData) => {
    cadastrar(cpf, {
      onSuccess: () => {
        console.log("deu certo");
        onSuccess?.();
      },
      onError: () => {
        console.log("deu erro");
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2>Identifique-se para votar</h2>
      <div>
        <label>CPF:</label>
        <input placeholder="Apenas números" {...register("cpf")} />
        {errors.cpf && (
          <span style={{ color: "red" }}>{errors.cpf.message}</span>
        )}
      </div>
      {error && <div style={{ color: "red" }}>Erro ao cadastrar CPF.</div>}
      <button type="submit" disabled={isPending}>
        {isPending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
