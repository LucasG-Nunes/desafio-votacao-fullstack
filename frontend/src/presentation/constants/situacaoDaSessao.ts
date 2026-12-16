export type SituacaoSessao = "sem-sessao" | "aberta" | "encerrada";

export const ROTULOS_SESSAO: Record<SituacaoSessao, string> = {
  "sem-sessao": "Aguardando sessão",
  aberta: "Sessão aberta",
  encerrada: "Sessão encerrada",
};
