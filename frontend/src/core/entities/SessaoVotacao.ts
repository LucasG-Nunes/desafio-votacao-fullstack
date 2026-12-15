export class SessaoVotacao {
  constructor(
    readonly id: string,
    readonly pautaId: string,
    readonly dataAbertura: Date,
    readonly dataFechamento: Date,
  ) {}
}
