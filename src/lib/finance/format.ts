/** "US$ 62.589,00": sempre dólar, sem conversão. */
export function usd(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const int = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const dec = String(abs % 100).padStart(2, "0");
  return `US$ ${int},${dec}`;
}

/** yyyy-mm-dd -> dd/mm/aaaa */
export function dateBR(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d ?? ""}/${m ?? ""}/${y ?? ""}`;
}

/** 0.968 -> "96,8%" */
export function pct(ratio: number): string {
  return `${(ratio * 100).toFixed(1).replace(".", ",")}%`;
}

export const NOT_INFORMED = "Não informado";
