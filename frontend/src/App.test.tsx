import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { api } from "./infrastructure/http/api";
import { CHAVE_TOUR_VISTO } from "./presentation/utils/persistencia";

class ResizeObserverFalso {
  observe() {}
  disconnect() {}
  unobserve() {}
}

const PAUTA = {
  id: "p1",
  descricao: "Aprovar o orçamento",
  criadoEm: "2026-12-15T12:00:00",
};

function renderizar(rota = "/") {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter initialEntries={[rota]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ResizeObserverFalso);
  Element.prototype.scrollIntoView = vi.fn();
  localStorage.clear();
  vi.spyOn(api, "get").mockImplementation((url) =>
    Promise.resolve({
      data: url === "/pautas" ? [PAUTA] : { ...PAUTA, sessao: null },
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Tour guiado", () => {
  it("abre na primeira visita e percorre todos os passos pelo teclado", async () => {
    const usuario = userEvent.setup();
    renderizar();

    expect(screen.getByRole("dialog")).toHaveAccessibleName(/boas-vindas/i);
    expect(screen.getByText("1 de 7")).toBeInTheDocument();

    await usuario.keyboard("{ArrowRight}{ArrowRight}");
    expect(await screen.findByText("Navegue por aqui")).toBeInTheDocument();
    expect(await screen.findByText("Aprovar o orçamento")).toBeInTheDocument();

    await usuario.keyboard("{ArrowLeft}");
    expect(screen.getByText("Comece pelo CPF")).toBeInTheDocument();
    expect(localStorage.getItem(CHAVE_TOUR_VISTO)).toBeNull();

    await usuario.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(localStorage.getItem(CHAVE_TOUR_VISTO)).not.toBeNull();
    expect(screen.getByRole("button", { name: "Tour guiado" })).toHaveFocus();
  });

  it("descreve cada passo e prende o foco no balão", async () => {
    const usuario = userEvent.setup();
    renderizar();

    const balao = screen.getByTestId("tour-popover");
    expect(balao).toHaveAttribute("aria-modal", "true");
    expect(balao).toHaveAccessibleDescription();
    expect(balao).toHaveFocus();

    await usuario.tab();
    expect(screen.getByTestId("tour-pular")).toHaveFocus();
    await usuario.tab();
    expect(screen.getByTestId("tour-proximo")).toHaveFocus();
    await usuario.tab();
    expect(screen.getByTestId("tour-pular")).toHaveFocus();
    await usuario.tab({ shift: true });
    expect(screen.getByTestId("tour-proximo")).toHaveFocus();

    await usuario.keyboard("{Enter}");
    expect(balao).toHaveFocus();
    expect(balao).toHaveAccessibleName("Comece pelo CPF");
    await usuario.tab({ shift: true });
    await usuario.tab({ shift: true });
    expect(screen.getByTestId("tour-anterior")).toHaveFocus();
    await usuario.keyboard(" ");
    expect(balao).toHaveAccessibleName(/boas-vindas/i);
  });

  it("não abre de novo sozinho, mas reabre pelo botão e devolve o foco", async () => {
    localStorage.setItem(CHAVE_TOUR_VISTO, "true");
    const usuario = userEvent.setup();
    renderizar();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const botao = screen.getByRole("button", { name: "Tour guiado" });
    await usuario.click(botao);
    expect(screen.getByRole("dialog")).toHaveFocus();

    await usuario.click(screen.getByRole("button", { name: "Pular tour" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(botao).toHaveFocus();
  });
});

describe("Fluxos com a API", () => {
  beforeEach(() => localStorage.setItem(CHAVE_TOUR_VISTO, "true"));

  it("envia o CPF sem máscara e segue para as pautas", async () => {
    const post = vi
      .spyOn(api, "post")
      .mockResolvedValue({ data: { id: "a1", cpf: "12345678901" } });
    const usuario = userEvent.setup();
    renderizar();

    const campo = screen.getByLabelText("CPF");
    await usuario.type(campo, "12345678901");
    expect(campo).toHaveValue("123.456.789-01");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByRole("heading", { name: "Pautas" }),
    ).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/associado", { cpf: "12345678901" });
    expect(localStorage.getItem("associadoId")).toBe("a1");
  });

  it("lista as pautas com uma única requisição", async () => {
    renderizar("/pautas");
    expect(
      await screen.findByRole("link", { name: /aprovar o orçamento/i }),
    ).toHaveAttribute("href", "/pautas/p1");
    expect(api.get).toHaveBeenCalledTimes(1);
  });

  it("confirma o voto registrado", async () => {
    localStorage.setItem("associadoId", "a1");
    const post = vi
      .spyOn(api, "post")
      .mockResolvedValue({ data: { id: "v1", registradoEm: "2026-12-15" } });
    renderizar("/votar/s1");

    await userEvent.click(screen.getByRole("button", { name: "NÃO" }));

    expect(await screen.findByText("Voto registrado")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/sessoes/s1/votos", {
      associadoId: "a1",
      decisao: "NAO",
    });
  });
});

describe("Acessibilidade", () => {
  beforeEach(() => localStorage.setItem(CHAVE_TOUR_VISTO, "true"));

  it("liga a mensagem de erro ao campo e leva o foco a ele", async () => {
    const usuario = userEvent.setup();
    renderizar();

    const campo = screen.getByLabelText("CPF");
    expect(campo).toHaveAttribute("aria-invalid", "false");
    expect(campo).not.toHaveAttribute("aria-describedby");

    await usuario.type(campo, "123{Enter}");

    await waitFor(() => expect(campo).toBeInvalid());
    expect(campo).toHaveAccessibleDescription(/11 números/);
    expect(screen.getByRole("alert")).toHaveTextContent(/11 números/);
    expect(campo).toHaveFocus();
  });

  it("marca a página atual no menu e leva o foco ao conteúdo ao navegar", async () => {
    const usuario = userEvent.setup();
    renderizar();

    const menu = within(screen.getByRole("navigation", { name: "Principal" }));
    const identificacao = menu.getByRole("link", { name: "Identificação" });
    const pautas = menu.getByRole("link", { name: /^Pautas/ });
    expect(identificacao).toHaveAttribute("aria-current", "page");
    expect(pautas).not.toHaveAttribute("aria-current");

    pautas.focus();
    await usuario.keyboard("{Enter}");

    expect(await screen.findByTestId("pagina-pautas")).toBeInTheDocument();
    expect(pautas).toHaveAttribute("aria-current", "page");
    expect(identificacao).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("main")).toHaveFocus();
    expect(document.title).toBe("Pautas | Votação Cooperativa");
  });

  it("pula o menu pelo primeiro Tab", async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.tab();
    expect(screen.getByTestId("pular-para-conteudo")).toHaveFocus();
    await usuario.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("vota pelo teclado uma única vez e anuncia a confirmação", async () => {
    localStorage.setItem("associadoId", "a1");
    let responder: (resposta: unknown) => void;
    const post = vi
      .spyOn(api, "post")
      .mockReturnValue(new Promise((resolver) => (responder = resolver)));
    const usuario = userEvent.setup();
    renderizar("/votar/s1");

    const sim = screen.getByRole("button", { name: "SIM" });
    const nao = screen.getByRole("button", { name: "NÃO" });
    expect(sim).toHaveAttribute("aria-pressed", "false");
    sim.focus();
    await usuario.keyboard(" ");

    await waitFor(() => expect(sim).toHaveAttribute("aria-pressed", "true"));
    expect(sim).toHaveFocus();
    await usuario.click(nao);
    await usuario.keyboard("{Enter}");
    expect(post).toHaveBeenCalledTimes(1);

    responder!({ data: { id: "v1", registradoEm: "2026-12-15" } });
    const titulo = await screen.findByRole("heading", {
      name: "Voto registrado",
    });
    expect(titulo).toHaveFocus();
    expect(screen.getByRole("status")).toContainElement(titulo);
  });

  it("não reenvia o formulário enquanto a resposta não chega", async () => {
    const post = vi.spyOn(api, "post").mockReturnValue(new Promise(() => {}));
    const usuario = userEvent.setup();
    renderizar();

    await usuario.type(screen.getByLabelText("CPF"), "12345678901{Enter}");
    const botao = await screen.findByRole("button", { name: "Entrando..." });
    expect(botao).toHaveAttribute("aria-busy", "true");
    await usuario.click(botao);
    await usuario.type(screen.getByLabelText("CPF"), "{Enter}");
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("expõe a apuração como barras de progresso", async () => {
    vi.mocked(api.get).mockImplementation((url) =>
      Promise.resolve({
        data: url.endsWith("/resultados")
          ? { pautaId: "p1", votosSim: 3, votosNao: 1, resultado: "APROVADA" }
          : {
              ...PAUTA,
              sessao: {
                id: "s1",
                aberta: false,
                dataFechamento: "2026-12-15T12:05:00",
              },
            },
      }),
    );
    renderizar("/pautas/p1");

    const barra = await screen.findByRole("progressbar", { name: "Votos SIM" });
    expect(barra).toHaveAttribute("aria-valuenow", "75");
    expect(barra).toHaveAttribute("aria-valuemin", "0");
    expect(barra).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByTestId("resultado-situacao")).toHaveTextContent(
      "Pauta aprovada",
    );
  });
});
