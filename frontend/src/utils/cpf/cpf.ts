export const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

/** Formata progressivamente: 12345678901 -> 123.456.789-01 */
export function formatarCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}
