import { isAxiosError } from "axios";

export function mensagemDeErro(erro: unknown, padrao: string): string {
  if (!isAxiosError<{ mensagem?: unknown }>(erro)) return padrao;
  if (!erro.response) {
    return "Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.";
  }
  const mensagem = erro.response.data?.mensagem;
  const apresentavel =
    typeof mensagem === "string" &&
    mensagem.length > 0 &&
    mensagem.length <= 160 &&
    !/exception|error/i.test(mensagem);
  return apresentavel ? mensagem : padrao;
}
