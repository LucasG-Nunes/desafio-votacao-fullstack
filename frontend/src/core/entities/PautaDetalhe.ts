export class SessaoResumo {
  constructor(
    readonly id: string,
    readonly aberta: boolean,
    readonly dataFechamento: Date,
  ) {}
}

export class PautaDetalhe {
  constructor(
    readonly id: string,
    readonly descricao: string,
    readonly criadoEm: Date,
    readonly sessao: SessaoResumo | null,
  ) {}
}
