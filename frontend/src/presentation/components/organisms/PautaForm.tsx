import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCriarPauta } from "@/presentation/hooks/useCriarPauta";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { Botao } from "@/presentation/components/atoms/Botao";
import { CampoFormulario } from "@/presentation/components/molecules/CampoFormulario";
import { MensagemCampo } from "@/presentation/components/atoms/MensagemCampo";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

const pautaSchema = z.object({
  descricao: z.string().min(3, "A descrição deve ter no mínimo 3 caracteres."),
});

type PautaFormData = z.infer<typeof pautaSchema>;

export function PautaForm() {
  const { mutate: criarPauta, isPending, isSuccess, error } = useCriarPauta();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PautaFormData>({
    resolver: zodResolver(pautaSchema),
    defaultValues: { descricao: "" },
  });

  const onSubmit = (data: PautaFormData) => {
    criarPauta(data.descricao, {
      onSuccess: () => reset(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="painel pilha"
      data-tour="nova-pauta"
      data-testid="form-pauta"
    >
      <h2>Criar nova pauta</h2>
      <div className="linha-formulario">
        <CampoFormulario
          id="descricao"
          rotulo="O que será votado?"
          data-testid="campo-descricao"
          aria-required="true"
          autoComplete="off"
          placeholder="Ex.: Aprovar o orçamento anual"
          invalido={!!errors.descricao}
          aria-describedby={errors.descricao ? "descricao-erro" : undefined}
          {...register("descricao")}
        />
        <Botao
          type="submit"
          data-testid="botao-criar-pauta"
          carregando={isPending}
        >
          {isPending ? "Criando..." : "Criar pauta"}
        </Botao>
      </div>
      {errors.descricao && (
        <MensagemCampo id="descricao-erro" tipo="erro">
          {errors.descricao.message}
        </MensagemCampo>
      )}
      {error && (
        <Alerta tipo="erro">
          {mensagemDeErro(error, "Erro ao criar a pauta.")}
        </Alerta>
      )}
      {isSuccess && !isDirty && (
        <Alerta tipo="sucesso">
          Pauta criada. Abra a pauta na lista para iniciar a votação.
        </Alerta>
      )}
    </form>
  );
}
