import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { mensagemDeErro } from "./mensagemDeErro";

describe("mensagemDeErro", () => {
  const erroDaApi = (mensagem: unknown) =>
    new AxiosError("falhou", "ERR", undefined, undefined, {
      data: { mensagem },
    } as AxiosResponse);

  it("usa a mensagem de negócio da API", () => {
    expect(
      mensagemDeErro(erroDaApi("Este CPF já está cadastrado."), "Padrão"),
    ).toBe("Este CPF já está cadastrado.");
  });

  it("usa o texto padrão para mensagens técnicas ou ausentes", () => {
    expect(mensagemDeErro(erroDaApi("JSON parse error: x"), "Padrão")).toBe(
      "Padrão",
    );
    expect(mensagemDeErro(erroDaApi(undefined), "Padrão")).toBe("Padrão");
    expect(mensagemDeErro(new Error("x"), "Padrão")).toBe("Padrão");
  });

  it("explica a falha de conexão", () => {
    expect(mensagemDeErro(new AxiosError("Network Error"), "Padrão")).toMatch(
      /falar com o servidor/,
    );
  });
});
