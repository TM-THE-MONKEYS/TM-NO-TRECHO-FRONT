/**
 * Filtro para o `mutate` do SWR. As chaves com filtros são arrays cujo primeiro
 * item é o nome (`["freights-list", página, ...]`): `mutate("freights-list")`
 * não as encontra.
 */
export function keyHasHead(...heads: string[]): (key: unknown) => boolean {
  return (key) => {
    const head: unknown = Array.isArray(key) ? key[0] : key
    return typeof head === "string" && heads.includes(head)
  }
}

/** Telas de fretes cujos totais mudam com qualquer custo, status ou lançamento. */
export const FREIGHT_TOTAL_HEADS = [
  "freights-list",
  "driver-freights-list",
  "freights-summary",
  "freights-summary-fleet",
  "freights-costs-summary",
  "freight-breakdown",
]
