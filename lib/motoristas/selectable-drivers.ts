import type { DriverStatus } from "@/types"

/**
 * Motoristas para seletores e filtros: sem os inativos.
 *
 * `keepId` mantém o já escolhido mesmo inativo (frete antigo), para o campo não
 * aparecer vazio. Para mostrar nome no histórico, use a lista completa.
 */
export function selectableDrivers<T extends { id: string; status?: DriverStatus }>(
  drivers: T[],
  keepId?: string | null,
): T[] {
  return drivers.filter((d) => d.status !== "inativo" || d.id === keepId)
}
