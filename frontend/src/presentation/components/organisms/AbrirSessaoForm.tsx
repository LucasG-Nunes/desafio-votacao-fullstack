import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAbrirSessao } from "@/presentation/hooks/useAbrirSessao";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { Botao } from "@/presentation/components/atoms/Botao";
import { CampoFormulario } from "@/presentation/components/molecules/CampoFormulario";
import { MensagemCampo } from "@/presentation/components/atoms/MensagemCampo";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

const abrirSessaoSchema = z.object({
  duracaoMinutos: z
    .number()
    .int("A duração deve ser um número inteiro.")
    .positive("A duração deve ser maior que zero.")
    .optional()
    .or(z.nan().transform(() => undefined)),
});

interface AbrirSessaoFormData {
  duracaoMinutos?: number;
}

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
      { onSuccess: () => onSuccess?.() },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="pilha"
      data-testid="form-sessao"
      noValidate
    >
      <div className="linha-formulario">
        <CampoFormulario
          id="duracaoMinutos"
          rotulo="Duração (minutos)"
          data-testid="campo-duracao"
          className="numerico"
          type="number"
          inputMode="numeric"
          placeholder="1"
          invalido={!!errors.duracaoMinutos}
          aria-describedby="duracao-ajuda"
          {...register("duracaoMinutos", { valueAsNumber: true })}
        />
        <Botao
          type="submit"
          data-testid="botao-abrir-sessao"
          carregando={isPending}
        >
          {isPending ? "Abrindo..." : "Abrir sessão"}
        </Botao>
      </div>
      {errors.duracaoMinutos ? (
        <MensagemCampo key="erro" id="duracao-ajuda" tipo="erro">
          {errors.duracaoMinutos.message}
        </MensagemCampo>
      ) : (
        <MensagemCampo key="ajuda" id="duracao-ajuda" tipo="ajuda">
          Sem preencher, a sessão dura 1 minuto.
        </MensagemCampo>
      )}
      {error && (
        <Alerta tipo="erro">
          {mensagemDeErro(error, "Erro ao tentar abrir a sessão.")}
        </Alerta>
      )}
    </form>
  );
}
