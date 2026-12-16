export interface PassoTour {
  titulo: string;
  texto: string;
  alvo?: string;
  rota?: string;
}

export function montarPassos(primeiraPautaId?: string): PassoTour[] {
  return [
    {
      titulo: "Boas-vindas à votação cooperativa",
      texto:
        "Aqui os associados decidem juntos: alguém cria uma pauta, abre uma sessão com tempo marcado e cada um vota SIM ou NÃO. Este tour leva cerca de um minuto.",
    },
    {
      titulo: "Comece pelo CPF",
      texto:
        "O CPF identifica o associado e garante um único voto por sessão. O sistema consulta se ele está apto a votar; se não estiver, o motivo aparece aqui.",
      alvo: "identificacao",
      rota: "/",
    },
    {
      titulo: "Navegue por aqui",
      texto: primeiraPautaId
        ? "Alterne entre a identificação e as pautas. O item branco mostra onde você está, e o número em âmbar conta as pautas cadastradas."
        : "Alterne entre a identificação e as pautas. O item branco mostra onde você está.",
      alvo: "navegacao",
      rota: "/pautas",
    },
    {
      titulo: "Crie uma pauta",
      texto:
        "Descreva o que será decidido. A pauta entra na lista na hora, ainda sem votação aberta.",
      alvo: "nova-pauta",
      rota: "/pautas",
    },
    {
      titulo: "Abra a pauta",
      texto: primeiraPautaId
        ? "Escolha uma pauta da lista para ver os detalhes, abrir a sessão, votar ou conferir o resultado."
        : "As pautas criadas aparecem aqui. Cada uma leva aos detalhes, à votação e ao resultado.",
      alvo: "lista-pautas",
      rota: "/pautas",
    },
    {
      titulo: "Sessão, voto e apuração",
      texto:
        "Tudo acontece na página da pauta: defina a duração, acompanhe o tempo restante e vá para a votação. Quando o tempo acaba, o resultado aparece no mesmo lugar.",
      ...(primeiraPautaId && {
        alvo: "sessao",
        rota: `/pautas/${primeiraPautaId}`,
      }),
    },
    {
      titulo: "Reveja quando quiser",
      texto: "Este botão reabre o tour em qualquer tela.",
      alvo: "tour",
    },
  ];
}
