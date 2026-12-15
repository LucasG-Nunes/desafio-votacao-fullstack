export class Resultado {
  constructor(
    readonly pautaId: string,
    readonly sessaoId: string,
    readonly votosSim: number,
    readonly votosNao: number,
    readonly resultado: string,
  ) {}
}
