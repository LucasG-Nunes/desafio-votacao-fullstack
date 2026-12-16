import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCadastrarAssociado } from "@/presentation/hooks/useCadastrarAssociado";
import { Alerta } from "@/presentation/components/molecules/Alerta";
import { Botao } from "@/presentation/components/atoms/Botao";
import { formatarCpf, somenteDigitos } from "@/utils/cpf";
import { CampoFormulario } from "@/presentation/components/molecules/CampoFormulario";
import { MensagemCampo } from "@/presentation/components/atoms/MensagemCampo";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

const associadoSchema = z.object({
  cpf: z.string().length(11, "O CPF deve ter exatamente 11 números."),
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
    cadastrar(cpf, { onSuccess: () => onSuccess?.() });
  };

  const campoCpf = register("cpf", {
    setValueAs: (valor?: string) => somenteDigitos(valor ?? ""),
    onChange: (evento: { target: HTMLInputElement }) => {
      const campo = evento.target;
      const cursorNoFim = campo.selectionStart === campo.value.length;
      if (cursorNoFim) campo.value = formatarCpf(campo.value);
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="painel pilha"
      data-tour="identificacao"
      data-testid="form-associado"
      noValidate
    >
      <h2>Identifique-se para votar</h2>
      <CampoFormulario
        id="cpf"
        rotulo="CPF"
        data-testid="campo-cpf"
        aria-required="true"
        className="numerico"
        inputMode="numeric"
        autoComplete="off"
        placeholder="000.000.000-00"
        invalido={!!errors.cpf}
        aria-describedby={errors.cpf ? "cpf-erro" : undefined}
        {...campoCpf}
      >
        {errors.cpf && (
          <MensagemCampo id="cpf-erro" tipo="erro">
            {errors.cpf.message}
          </MensagemCampo>
        )}
      </CampoFormulario>
      {error && (
        <Alerta tipo="erro">
          {mensagemDeErro(error, "Erro ao cadastrar CPF.")}
        </Alerta>
      )}
      <Botao type="submit" data-testid="botao-entrar" carregando={isPending}>
        {isPending ? "Entrando..." : "Entrar"}
      </Botao>
    </form>
  );
}
