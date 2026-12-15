import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAbrirSessao } from "@/presentation/hooks/useAbrirSessao";

const abrirSessaoSchema = z.object({
  duracaoMinutos: z
    .number()
    .int("A duração deve ser um número inteiro.")
    .positive("A duração deve ser maior que zero.")
    .optional()
    .or(z.nan().transform(() => undefined)),
});

type AbrirSessaoFormData = z.infer<typeof abrirSessaoSchema>;

interface AbrirSessaoFormProps {
  pautaId: string;
  onSuccess?: () => void;
}

export function AbrirSessaoForm({ pautaId, onSuccess }: AbrirSessaoFormProps) {
  const { mutate: abrirSessao, isPending, error } = useAbrirSessao();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AbrirSessaoFormData>({
    resolver: zodResolver(abrirSessaoSchema),
  });

  const onSubmit = (data: AbrirSessaoFormData) => {
    abrirSessao(
      { pautaId, duracaoMinutos: data.duracaoMinutos },
      {
        onSuccess: () => {
          if (onSuccess) onSuccess();
        },
        onError: () => {
          console.log("deu erro");
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="abrir-sessao-form">
      <h3>Abrir Sessão de Votação</h3>

      <div className="form-group">
        <label htmlFor="duracaoMinutos">Duração (minutos)</label>
        <input
          id="duracaoMinutos"
          type="number"
          placeholder="1"
          {...register("duracaoMinutos", { valueAsNumber: true })}
        />
        {errors.duracaoMinutos && (
          <span style={{ color: "red", display: "block" }}>
            {/* {errors.duracaoMinutos.message} */}
            <h1>deu erro</h1>
          </span>
        )}
      </div>

      {error && (
        <div style={{ color: "red", marginTop: "8px" }}>
          Erro ao tentar abrir a sessão.
        </div>
      )}

      <button type="submit" disabled={isPending} style={{ marginTop: "16px" }}>
        {isPending ? "Abrindo..." : "Abrir Sessão"}
      </button>
    </form>
  );
}
