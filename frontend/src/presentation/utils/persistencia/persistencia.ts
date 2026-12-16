export const CHAVE_TOUR_VISTO = "votacao_onboarding_v1_seen";

export function tourJaVisto(): boolean {
  try {
    return localStorage.getItem(CHAVE_TOUR_VISTO) !== null;
  } catch {
    return true;
  }
}

export function marcarTourVisto() {
  try {
    localStorage.setItem(CHAVE_TOUR_VISTO, "true");
  } catch {}
}
