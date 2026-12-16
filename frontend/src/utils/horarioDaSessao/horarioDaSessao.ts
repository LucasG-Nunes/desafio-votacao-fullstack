const TOLERANCIA_MS = 5 * 60_000;

export function ajustarFechamento(
  data: Date,
  aberta: boolean,
  agora: number = Date.now(),
): Date {
  const emUtc = Date.UTC(
    data.getFullYear(),
    data.getMonth(),
    data.getDate(),
    data.getHours(),
    data.getMinutes(),
    data.getSeconds(),
  );
  const contradizServidor = aberta
    ? emUtc < agora - TOLERANCIA_MS
    : emUtc > agora + TOLERANCIA_MS;

  return contradizServidor ? data : new Date(emUtc);
}

export function formatarRestante(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const horas = Math.floor(total / 3600);
  const minutos = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const segundos = String(total % 60).padStart(2, "0");
  return horas > 0
    ? `${horas}:${minutos}:${segundos}`
    : `${minutos}:${segundos}`;
}

export const formatarDataHora = (data: Date) =>
  data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

export const formatarData = (data: Date) =>
  data.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
