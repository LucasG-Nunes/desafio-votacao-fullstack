import { Alerta } from "@/presentation/components/molecules/Alerta";
import { OpcaoVoto } from "@/presentation/components/molecules/OpcaoVoto";
import { VotoConfirmado } from "@/presentation/components/molecules/VotoConfirmado";
import { useVotar } from "@/presentation/hooks/useVotar";
import { mensagemDeErro } from "@/utils/mensagemDeErro";

interface VotoFormProps {
  sessaoId: string;
  associadoId: string;
}

const DECISOES = ["SIM", "NAO"] as const;

export function VotoForm({ sessaoId, associadoId }: VotoFormProps) {
  const { mutate: votar, isPending, isSuccess, error, variables } = useVotar();

  return (
    <>
      {!isSuccess && (
        <div className="pilha" data-testid="form-voto">
          <div
            className="opcoes-voto"
            role="group"
            aria-label="Qual o seu voto?"
          >
            {DECISOES.map((decisao) => (
              <OpcaoVoto
                key={decisao}
                decisao={decisao}
                enviando={isPending && variables?.decisao === decisao}
                bloqueada={isPending}
                onClick={() => votar({ sessaoId, associadoId, decisao })}
              />
            ))}
          </div>
          {error && (
            <Alerta tipo="erro">
              {mensagemDeErro(error, "Não foi possível registrar o voto.")}
            </Alerta>
          )}
        </div>
      )}

      <div role="status" aria-live="polite">
        {isSuccess && <VotoConfirmado decisao={variables.decisao} />}
      </div>
    </>
  );
}
